import { Suspense, useState } from 'react';
import MarketTab from '../../features/market/components/MarketTab';
import ListingDetail from '../../features/market/components/ListingDetail';
import VendorProfile from '../../features/market/components/VendorProfile';
import { marketApi, type ListingCard } from '../../features/market/api';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';

/**
 * The Market tab: grid or seller feed → listing → seller profile.
 *
 * Three levels, but still one state machine: which screen you are on is just
 * what (listing, vendor) is set to, so the tab switcher stays trivial.
 */
export default function MarketTabView() {
  const { activeTab, appTheme, userCoords, selectedPreset } = useNearbyRuntime();
  const [openListing, setOpenListing] = useState<ListingCard | null>(null);
  const [vendorId, setVendorId] = useState<string | null>(null);

  const isDark = appTheme === 'dark';
  const town = (selectedPreset as { city?: string } | null)?.city;
  const coords = userCoords as { lat: number; lng: number } | null;

  const openListingById = async (id: string) => {
    try {
      const full = await marketApi.listing(id);
      setOpenListing(full as unknown as ListingCard);
      setVendorId(null);
    } catch {
      /* the listing screen shows its own error state */
    }
  };

  return (
    <>
      {activeTab === 'market' && (
        <div className="h-full overflow-hidden">
          <Suspense
            fallback={<div className="p-6 text-sm text-neutral-500">Loading market…</div>}
          >
            {openListing ? (
              <ListingDetail
                listing={openListing}
                isDark={isDark}
                onBack={() => setOpenListing(null)}
                onOpenVendor={(id) => setVendorId(id)}
              />
            ) : vendorId ? (
              <VendorProfile
                vendorId={vendorId}
                isDark={isDark}
                onBack={() => setVendorId(null)}
                onOpenListing={(id) => void openListingById(id)}
              />
            ) : (
              <MarketTab
                isDark={isDark}
                coords={coords}
                town={town}
                onOpenListing={(listing) => setOpenListing(listing)}
                onOpenVendor={(id) => setVendorId(id)}
              />
            )}
          </Suspense>
        </div>
      )}
    </>
  );
}
