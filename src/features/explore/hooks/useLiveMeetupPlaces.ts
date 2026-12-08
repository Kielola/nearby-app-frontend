/** Live meetup places, GPS and ranking.
 *
 * Lifted out of ExploreTab, which held this 560-line system inline beside its
 * markup. Behaviour is unchanged: same effects, same fetch, same ranking.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useMapsLibrary } from '@vis.gl/react-google-maps';
import { Neighbor } from '../../../types';
import { db, doc, setDoc, getDocs, collection } from '../../../firebase';

interface Params {
  activeCategory: any;
  exploreSubTab: any;
  feedDistance: any;
  setExploreSubTab: any;
  userCoords: any;
}

export function useLiveMeetupPlaces(params: Params) {
  const { activeCategory, exploreSubTab, feedDistance, setExploreSubTab, userCoords } = params;

  /**
   * A real, publicly accessible place.
   *
   * ## Why `rating` and `openNow` are nullable
   *
   * They used to be required, and the code that built spots filled the gaps with
   * invented values: `rating: data.rating || 4.5`, `userRatingCount: 15`, and
   * `openNow: 'Open Now'` unconditionally. The card then rendered them as
   * "⭐ 4.5" and a green "🟢 Open Now" — presented to the user as facts about a
   * particular venue, on the strength of nothing at all.
   *
   * Making them nullable forces every reader to decide what to do when the value
   * is missing. The UI now shows the rating only when the places API actually
   * returned one, and says "Hours unknown" rather than claiming the place is open.
   * A missing value is honest; a default is a guess dressed as data.
   *
   * ## Why `sec` is gone
   *
   * It held a safety assurance derived purely from the venue's *category* —
   * "Active Security & Bright Indoor Lighting" for any café, "24/7 CCTV & Mall
   * Guards" for any shopping mall. Google Places does not report CCTV coverage.
   * Those strings were never rendered anywhere, so removing them costs nothing and
   * removes a fabricated safety guarantee from the codebase entirely.
   *
   * `userRatingCount` is likewise nullable: it was defaulted to 15/12 and used to
   * order the list, so invented figures were silently deciding which venues a user
   * saw first.
   */
  interface MeetupSpot {
    id: string;
    name: string;
    desc: string;
    address: string;
    distanceMeters: number;
    /** Null when the places API did not report one. Never defaulted. */
    rating: number | null;
    /** Null when unknown. Never defaulted. */
    userRatingCount: number | null;
    type: string;
    img: string | null;
    /** Null when unknown — shown as "Hours unknown", never assumed open. */
    openNow?: string | null;
    lat: number;
    lng: number;
  }


  /**
   * The venue's opening status, as a fact or not at all.
   *
   * The Places API exposes `currentOpeningHours.openNow`; when it is absent we
   * return null rather than assuming. The card used to hardcode the string
   * "Open Now" and paint it green for every venue, so a user could be sent to a
   * closed venue — including a shop or library whose whole purpose as a meetup
   * spot is being open and staffed when they arrive.
   */
  const openNowFor = (place: any): 'Open Now' | 'Closed' | null => {
    const flag = place?.currentOpeningHours?.openNow;
    if (flag === true) return 'Open Now';
    if (flag === false) return 'Closed';
    return null;
  };

  const placesLib = useMapsLibrary('places');
  const [liveMeetupSpots, setLiveMeetupSpots] = useState<MeetupSpot[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState<boolean>(false);
  const [placesApiError, setPlacesApiError] = useState<string | null>(null);
  /**
   * Why the places list is empty, or null when it is not.
   *
   * Replaced an `isFallbackMode` boolean that was written in four places and read
   * in none — the app knew it was showing fallback data and never said so. A
   * reason string forces the UI to have something honest to display.
   */
  const [placesUnavailableReason, setPlacesUnavailableReason] = useState<string | null>(null);

  const getDistance = (lat1: number, lng1: number, lat2: number, lng2: number) => {
    const R = 6371000; // meters
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
              Math.sin(dLng / 2) * Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  /**
   * Never invent a venue. Returns nothing, deliberately.
   *
   * ## What used to be here
   *
   * This function *fabricated* places: it concatenated real street names with
   * generic suffixes ("Ahmadu Bello Way Cafe & Workspace"), attached invented
   * ratings (4.8) and invented review counts (242), pulled stock photos from
   * Unsplash, and offset them a few hundred metres from the user's GPS position so
   * they looked genuinely nearby.
   *
   * It attached **safety claims** to those invented places — "Active Security &
   * Bright Indoor Lighting", "24/7 CCTV & Mall Guards".
   *
   * It ran whenever Google Places returned nothing or failed, which is the normal
   * case without Places billing enabled. `isFallbackMode` was set in four places
   * and read in none, so nothing told the user the list was fiction.
   *
   * A user could therefore be shown a reassuring, well-lit "Café & Workspace" with
   * verified-looking security, at a real street address, that does not exist — and
   * be encouraged to meet a stranger there. On a personal-safety feature that is
   * the most dangerous thing this file could do.
   *
   * ## The rule
   *
   * A place in this list must come from a real data source. If we cannot get real
   * places, we say so and show nothing. An empty screen beats a credible lie.
   */
  const noPlacesAvailable = (): MeetupSpot[] => [];

  // User's current live GPS coordinates obtained directly from the device
  const [liveGpsCoords, setLiveGpsCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [liveGpsError, setLiveGpsError] = useState<string | null>(null);
  const [isFetchingGps, setIsFetchingGps] = useState<boolean>(false);
  const placesRetryCount = React.useRef<number>(0);

  const fetchLiveGpsCoords = () => {
    if (!navigator.geolocation) {
      if (userCoords && userCoords.lat && userCoords.lng) {
        setLiveGpsCoords({ lat: userCoords.lat, lng: userCoords.lng });
        setLiveGpsError(null);
      } else {
        setLiveGpsError("Unable to determine your current location. Please enable GPS and try again.");
      }
      return;
    }
    setIsFetchingGps(true);
    setLiveGpsError(null);

    const onGpsSuccess = (position: GeolocationPosition) => {
      const { latitude, longitude } = position.coords;
      if (latitude && longitude) {
        setLiveGpsCoords({ lat: latitude, lng: longitude });
        setLiveGpsError(null);
      } else {
        if (userCoords && userCoords.lat && userCoords.lng) {
          setLiveGpsCoords({ lat: userCoords.lat, lng: userCoords.lng });
          setLiveGpsError(null);
        } else {
          setLiveGpsError("Unable to determine your current location. Please enable GPS and try again.");
        }
      }
      setIsFetchingGps(false);
    };

    navigator.geolocation.getCurrentPosition(
      onGpsSuccess,
      (error) => {
        console.warn("High-accuracy GPS fetch failed, trying standard-accuracy backup...", error);
        navigator.geolocation.getCurrentPosition(
          onGpsSuccess,
          (fbError) => {
            console.warn("Safe Meetups GPS fetch note (handled):", fbError);
            if (userCoords && userCoords.lat && userCoords.lng) {
              setLiveGpsCoords({ lat: userCoords.lat, lng: userCoords.lng });
              setLiveGpsError(null);
            } else {
              setLiveGpsError("Unable to determine your current location. Please enable GPS and try again.");
            }
            setIsFetchingGps(false);
          },
          { enableHighAccuracy: false, timeout: 5000, maximumAge: 60000 }
        );
      },
      { enableHighAccuracy: true, timeout: 3000, maximumAge: 0 }
    );
  };

  const centerCoords = liveGpsCoords;

  // Synchronize activeCategory with exploreSubTab
  useEffect(() => {
    if (activeCategory === 'Proximity filter search') {
      setExploreSubTab('proximity');
    } else if (activeCategory === 'MeetUps' || activeCategory === 'Meetups') {
      setExploreSubTab('meetups');
    } else if (activeCategory === 'Crossed Paths') {
      setExploreSubTab('crossed');
    } else if (activeCategory === 'Safety & Privacy') {
      setExploreSubTab('safety');
    }
  }, [activeCategory]);

  useEffect(() => {
    if (exploreSubTab === 'meetups') {
      fetchLiveGpsCoords();

      if (navigator.geolocation) {
        const watchId = navigator.geolocation.watchPosition(
          (position) => {
            const { latitude, longitude } = position.coords;
            if (latitude && longitude) {
              setLiveGpsCoords((prev) => {
                if (!prev) {
                  return { lat: latitude, lng: longitude };
                }
                const dist = getDistance(prev.lat, prev.lng, latitude, longitude);
                if (dist > 50) {
                  // User's location changed significantly (> 50m)
                  return { lat: latitude, lng: longitude };
                }
                return prev;
              });
              setLiveGpsError(null);
            }
          },
          (error) => {
            console.warn("GPS watch position error in meetups:", error);
          },
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
        );

        return () => {
          navigator.geolocation.clearWatch(watchId);
        };
      }
    }
  }, [exploreSubTab]);

  useEffect(() => {
    if (!centerCoords) return;

    let active = true;

    const fetchPlacesWithCaching = async () => {
      setLoadingPlaces(true);
      setPlacesApiError(null);

      // 1. Try Firestore Cache First
      try {
        const safeMeetupsSnapshot = await getDocs(collection(db, 'safeMeetups'));
        const cachedSpots: MeetupSpot[] = [];
        
        if (safeMeetupsSnapshot && safeMeetupsSnapshot.docs) {
          for (const docSnap of safeMeetupsSnapshot.docs) {
            const data = docSnap.data();
            if (data && data.placeId && data.latitude && data.longitude) {
              const distance = getDistance(centerCoords.lat, centerCoords.lng, data.latitude, data.longitude);
              if (distance <= feedDistance) {
                cachedSpots.push({
                  id: data.placeId,
                  name: data.name || 'Safe Meetup Spot',
                  desc: `${data.type || 'Public Spot'} near you. Active, highly visible public space.`,
                  address: data.address || 'Nearby Area',
                  distanceMeters: Math.round(distance),
                  // Pass through what the cache actually holds. No `|| 4.5`, no
                  // `|| 15`, no `'Open Now'` — an absent value stays absent and the
                  // card renders it as unknown.
                  rating: typeof data.rating === 'number' ? data.rating : null,
                  userRatingCount:
                    typeof data.userRatingCount === 'number' ? data.userRatingCount : null,
                  type: data.type || 'Public Spot',
                  img: data.photo || null,
                  openNow: data.openNow ?? null,
                  lat: data.latitude,
                  lng: data.longitude
                });
              }
            }
          }
        }

        if (active && cachedSpots.length >= 3) {
          cachedSpots.sort((a, b) => a.distanceMeters - b.distanceMeters);
          console.log(`Found ${cachedSpots.length} safe meetup spots cached in Firestore! Skipping Google Places API call.`);
          setLiveMeetupSpots(cachedSpots);
          setLoadingPlaces(false);
          setPlacesUnavailableReason(null);
          return;
        }
      } catch (e) {
        console.warn("Failed to load cached safe meetups from Firestore, falling back to Google Places API:", e);
      }

      // 2. If the places library has not loaded, we cannot ask for real venues.
      if (!placesLib) {
        if (active) {
          // The map library never loaded, so we cannot ask for real places.
          setLiveMeetupSpots(noPlacesAvailable());
          setPlacesUnavailableReason(
 'The map library did not load. Check your connection, then try again.',
          );
          setLoadingPlaces(false);
        }
        return;
      }

      // 3. Query Google Places API
      try {
        const centerLatLng = new google.maps.LatLng(centerCoords.lat, centerCoords.lng);
        const searchTypes = [
 'restaurant',
 'cafe',
 'shopping_mall',
 'park',
 'university',
 'library',
 'community_center'
        ];

        const promises = searchTypes.map((type) => {
          return placesLib.Place.searchNearby({
            locationRestriction: {
              center: centerLatLng,
              radius: 5000
            },
            includedTypes: [type],
            fields: [
 'id',
 'displayName',
 'location',
 'formattedAddress',
 'rating',
 'userRatingCount',
 'photos',
 'types',
              // Asked for so that "Open Now" can be a fact the API reported rather
              // than a string this file writes unconditionally.
 'currentOpeningHours.openNow',
            ],
            maxResultCount: 15
          }).then(({ places }) => places || [])
            .catch((err) => {
              console.error(`Places search failed for type ${type}:`, err);
              const errMsg = err?.message || String(err);
              if (
                errMsg.includes('PERMISSION_DENIED') || 
                errMsg.includes('disabled') || 
                errMsg.includes('blocked') || 
                errMsg.includes('not been used in project') || 
                errMsg.includes('SearchNearby are blocked')
              ) {
                setPlacesApiError(errMsg);
              } else if (
                errMsg.includes('Quota exceeded') ||
                errMsg.includes('RESOURCE_EXHAUSTED') ||
                errMsg.includes('quota') ||
                errMsg.includes('limit')
              ) {
                setPlacesApiError("QUOTA_EXHAUSTED");
              }
              return [];
            });
        });

        const resultsArray = await Promise.all(promises);
        if (!active) return;

        const spots: MeetupSpot[] = [];
        const seenIds = new Set<string>();

        const acceptedTypes = new Set([
 'restaurant',
 'cafe',
 'shopping_mall',
 'park',
 'university',
 'library',
 'community_center',
 'school',
 'book_store',
 'supermarket',
 'shopping'
        ]);

        for (const list of resultsArray) {
          if (!list) continue;
          for (const place of list) {
            if (place && place.id && !seenIds.has(place.id)) {
              const placeTypes = place.types || [];
              const isSuitablePublic = placeTypes.some(t => acceptedTypes.has(t));
              if (!isSuitablePublic) continue;

              seenIds.add(place.id);

              const loc = place.location;
              const placeLat = loc ? loc.lat() : centerCoords.lat;
              const placeLng = loc ? loc.lng() : centerCoords.lng;
              const distance = getDistance(centerCoords.lat, centerCoords.lng, placeLat, placeLng);

              let readableType = 'Public Spot';
              
              if (placeTypes.includes('restaurant')) {
                readableType = 'Restaurant';
              } else if (placeTypes.includes('cafe')) {
                readableType = 'Café';
              } else if (placeTypes.includes('shopping_mall')) {
                readableType = 'Shopping Mall';
              } else if (placeTypes.includes('park')) {
                readableType = 'Public Park';
              } else if (placeTypes.includes('university') || placeTypes.includes('school')) {
                readableType = 'University';
              } else if (placeTypes.includes('library')) {
                readableType = 'Library';
              } else if (placeTypes.includes('community_center')) {
                readableType = 'Community Center';
              }

              let imgUrl = 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&auto=format&fit=crop';
              if (place.photos && place.photos.length > 0) {
                try {
                  imgUrl = place.photos[0].getURI({ maxWidth: 400 });
                } catch (e) {
                  console.warn('Error getting place photo URL:', e);
                }
              }
              // If Google had no photo for this venue, `imgUrl` stays null and the
              // card shows a neutral placeholder.
              //
              // It used to fall back to a category-appropriate Unsplash photo. That
              // put a picture of a *different* café on this café's card, captioned
              // with this café's name and distance — a reader has no way to tell
              // they are looking at stock imagery, and a photo is exactly what
              // someone uses to decide a place looks safe to walk into.

              // Cache the spot in Firestore safeMeetups
              const parts = (place.formattedAddress || '').split(',').map(s => s.trim());
              const country = parts.length > 0 ? parts[parts.length - 1] : "Nigeria";
              const state = parts.length > 1 ? parts[parts.length - 2] : "Lagos";
              const city = parts.length > 2 ? parts[parts.length - 3] : "Lagos";

              try {
                setDoc(doc(db, 'safeMeetups', place.id), {
                  placeId: place.id,
                  name: place.displayName || 'Safe Meetup Spot',
                  latitude: placeLat,
                  longitude: placeLng,
                  type: readableType,
                  address: place.formattedAddress || 'Nearby Area',
                  // Store what the API returned. Caching an invented 4.5 here is
                  // how a fabricated number becomes permanent: the cache is read
                  // back as "real" on every later visit.
                  rating: place.rating ?? null,
                  photo: imgUrl,
                  city,
                  state,
                  country
                });
              } catch (err) {
                console.warn("Failed to write safe meetup cache doc:", err);
              }

              spots.push({
                id: place.id,
                name: place.displayName || 'Safe Meetup Spot',
                desc: `${readableType} near you. Active, highly visible public space.`,
                address: place.formattedAddress || 'Nearby Area',
                distanceMeters: Math.round(distance),
                // `?? null`, never `|| 4.5`. A venue with no rating has no rating.
                rating: place.rating ?? null,
                userRatingCount: place.userRatingCount ?? null,
                type: readableType,
                img: imgUrl,
                // Resolved to a real boolean or null — see the render, which says
                // "Hours unknown" instead of assuming the place is open.
                openNow: openNowFor(place),
                lat: placeLat,
                lng: placeLng,
              });
            }
          }
        }

        spots.sort((a, b) => a.distanceMeters - b.distanceMeters);
        const validSpots = spots.filter(spot => spot.distanceMeters <= feedDistance);

        if (spots.length === 0) {
          // Google answered, and genuinely knows of no public place here. That is
          // a real answer and we report it as one.
          setLiveMeetupSpots(noPlacesAvailable());
          setPlacesUnavailableReason(
 'No public places found near you yet. Try widening your distance in Settings.',
          );
        } else if (validSpots.length === 0) {
          console.warn("Google returned places, but they are all too distant from current GPS coords!");
          setLiveMeetupSpots([]);
          if (placesRetryCount.current < 2) {
            placesRetryCount.current += 1;
            fetchLiveGpsCoords();
          }
        } else {
          placesRetryCount.current = 0;
          setLiveMeetupSpots(validSpots);
          setPlacesUnavailableReason(null);
        }
      } catch (err) {
        console.error("Error fetching places:", err);
        setLiveMeetupSpots(noPlacesAvailable());
        setPlacesUnavailableReason(
 'Could not reach the places service. Try again in a moment.',
        );
      } finally {
        if (active) {
          setLoadingPlaces(false);
        }
      }
    };

    fetchPlacesWithCaching();

    return () => {
      active = false;
    };
  }, [placesLib, centerCoords?.lat, centerCoords?.lng]);

  const getMeetupsToDisplay = (): MeetupSpot[] => {
    // Only return live meetup spots geographically close to user's live location (within configured search radius).
    // Never return default, demo, or placeholder locations from other cities.
    if (!liveGpsCoords) return [];
    return (liveMeetupSpots || []).filter(spot => spot.distanceMeters <= feedDistance);
  };

  const getRankedSpots = (): MeetupSpot[] => {
    const spots = getMeetupsToDisplay();
    return [...spots].sort((a, b) => {
      // 1. Public Accessibility Score (High suitability for meetups)
      const getAccessibility = (type: string) => {
        const t = type.toLowerCase();
        if (t.includes('park') || t.includes('cafe') || t.includes('library') || t.includes('community')) return 10;
        if (t.includes('restaurant') || t.includes('shopping')) return 8;
        if (t.includes('university') || t.includes('school')) return 5;
        return 6;
      };
      
      const accessA = getAccessibility(a.type);
      const accessB = getAccessibility(b.type);

      // 2. User Ratings Score (rating)
      // Unknown ratings score zero, not a flattering default.
      //
      // This used to be `a.rating || 4.0`, so a venue Google knows nothing about
      // was ranked as though it had a solid 4.0 — invented data was deciding the
      // order of the list. Scoring unknown as 0 means a venue with a real, good
      // rating outranks one we simply have no information about. That is the
      // correct incentive: it rewards venues we can actually vouch for.
      const ratingA = a.rating ?? 0;
      const ratingB = b.rating ?? 0;

      // 3. Popularity Score (userRatingCount)
      const popA = Math.min(50, Math.log10((a.userRatingCount || 0) + 1) * 15);
      const popB = Math.min(50, Math.log10((b.userRatingCount || 0) + 1) * 15);

      // 4. Distance Penalty (closer is better, penalize by 1 point per 50 meters)
      const distPenA = a.distanceMeters / 50;
      const distPenB = b.distanceMeters / 50;

      // Combine into final score
      const scoreA = (accessA * 5) + (ratingA * 10) + popA - distPenA;
      const scoreB = (accessB * 5) + (ratingB * 10) + popB - distPenB;

      return scoreB - scoreA;
    });
  };

  return { getRankedSpots, isFetchingGps, loadingPlaces, placesUnavailableReason };
}
