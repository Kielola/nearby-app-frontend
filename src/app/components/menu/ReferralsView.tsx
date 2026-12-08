/**
 * Settings · referrals
 *
 * Extracted from MenuTab, which held nine settings sub-views in one 1,400-line
 * component. Same markup, same runtime values, by the same names.
 */
import { motion } from 'motion/react';
import ReferralHub from '../../../features/referrals/components/ReferralHub';
import { useNearbyRuntime } from '../../context/NearbyRuntimeContext';

export default function ReferralsView() {
  const {
    settingsSubView,
    setSettingsSubView,
    appTheme,
    triggerBeep,
    theme,
  } = useNearbyRuntime();

  return (
    <>
                    {settingsSubView === 'referrals' && (
                      <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                      >
                        <ReferralHub
                          theme={appTheme === 'dark' ? 'dark' : 'light'}
                          onBack={() => {
                            triggerBeep(450, 0.05);
                            setSettingsSubView('main');
                          }}
                        />
                      </motion.div>
                    )}
    </>
  );
}
