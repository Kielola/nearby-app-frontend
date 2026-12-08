/** Sub-view lifted out of a monolithic screen. Markup is unchanged; every value
 *  it reads is named in Props, so the dependency is visible where it is used. */
import React from 'react';

type Props = {
  trustScore: any;
  isOwnProfile: any;
  neighbor: any;
  handleRateNeighbor: any;
  triggerBeep: any;
  setAudioFeedback: any;
  meetupsCompleted: any;
  verifiedMeetups: any;
  memberSince: any;
  isAFriend: any;
};

export default function ProfileTrustCard(props: Props) {
  const { meetupsCompleted, verifiedMeetups, memberSince, isAFriend, isOwnProfile, neighbor, handleRateNeighbor, triggerBeep, setAudioFeedback, trustScore } = props;

  return (
    <>
        <div className="px-5">
          <div className="bg-neutral-50/50 rounded-3xl border border-neutral-100 p-6 shadow-soft hover:shadow-soft-md transition-all duration-300 max-w-lg mx-auto space-y-5">
            <div className="flex justify-between items-center pb-2 border-b border-neutral-100/70">
              <span className="text-xs font-medium uppercase tracking-widest text-neutral-400 ">Verified Security Card</span>
              <span className="text-xs bg-[#0F8A5F]/10 text-[#0F8A5F] px-2 py-0.5 rounded-full font-medium">Level 2 Trust Check</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Trust score item */}
              <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-soft-sm text-center space-y-1">
                <span className="text-xs uppercase font-medium text-neutral-400 block">Trust Rating</span>
                <div className="flex items-center justify-center space-x-1">
                  <span className="text-[#0F8A5F] text-sm font-bold">
                    {"★".repeat(Math.round(trustScore ?? 0))}
                    {"☆".repeat(5 - Math.round(trustScore ?? 0))}
                  </span>
                  <span className="text-xs font-medium text-neutral-800 bg-neutral-50 px-1.5 py-0.5 rounded ">
                    {(trustScore ?? 0).toFixed(1)}
                  </span>
                </div>
              </div>

              {/* Trusted Meetups */}
              <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-soft-sm text-center space-y-1">
                <span className="text-xs uppercase font-medium text-neutral-400 block">Trusted Meetups</span>
                <span className="text-lg font-bold text-[#0F8A5F] block">
                  🤝 {meetupsCompleted}
                </span>
              </div>

              {/* Verified Meetups */}
              <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-soft-sm text-center space-y-1">
                <span className="text-xs uppercase font-medium text-neutral-400 block">Verified Meetups</span>
                <span className="text-lg font-bold text-emerald-600 block">
                  🔒 {verifiedMeetups}
                </span>
              </div>

              {/* Member Since */}
              <div className="p-4 bg-white rounded-2xl border border-neutral-100 shadow-soft-sm text-center space-y-1">
                <span className="text-xs uppercase font-medium text-neutral-400 block">Member Since</span>
                <span className="text-lg font-bold text-neutral-800 block">
                  ✨ {memberSince}
                </span>
              </div>
            </div>

            {/* Direct quick rating trigger if friend & other user */}
            {!isOwnProfile && neighbor && isAFriend && (
              <div className="bg-[#0F8A5F]/5 p-3.5 rounded-2xl border border-[#0F8A5F]/15 text-left space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-neutral-500 font-medium">Secure Rating Logger:</span>
                  <span className="text-xs bg-[#0F8A5F]/10 text-[#0F8A5F] px-1.5 py-0.5 rounded-full font-medium">Direct Record</span>
                </div>
                <div className="flex items-center space-x-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      onClick={async () => {
                        const comment = prompt(`Log review for ${neighbor.name}:`, "Excellent communication, highly safe meeting spot.");
                        if (comment !== null) {
                          await handleRateNeighbor(neighbor.id, star, comment);
                          triggerBeep(600, 0.08);
                          setAudioFeedback(`✓ Rated ${star} stars securely`);
                        }
                      }}
                      className="text-lg transition hover:scale-125 focus:scale-125 text-[#0F8A5F] hover:opacity-80"
                      title={`Submit rating for ${star} stars`}
                    >
                      ★
                    </button>
                  ))}
                  <span className="text-xs text-neutral-400 italic">Tap to record a meet</span>
                </div>
              </div>
            )}
          </div>
        </div>
    </>
  );
}
