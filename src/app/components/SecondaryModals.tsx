import StateSearchModal from './modals/StateSearchModal';
import EditProfileModal from './modals/EditProfileModal';
import ScheduleMeetupModal from './modals/ScheduleMeetupModal';
import InviteModal from './modals/InviteModal';
import NotificationsModal from './modals/NotificationsModal';
import HelpModal from './modals/HelpModal';
import NeighborProfileModal from './modals/NeighborProfileModal';
import AccountModal from './modals/AccountModal';
import FriendsModal from './modals/FriendsModal';
import NeighborFriendsModal from './modals/NeighborFriendsModal';
import ContactsModal from './modals/ContactsModal';
import ContactsPermissionModal from './modals/ContactsPermissionModal';

export default function SecondaryModals() {
  return (
    <>
      {/* ---------------------------------------------------- */}
      {/* NIGERIAN STATES MAP CENTRAL ACCURACY LOCATOR SEARCH */}
      {/* ---------------------------------------------------- */}
      <StateSearchModal />

      {/* ---------------------------------------------------- */}
      {/* 📝 NEW CUSTOM EDIT PROFILE DIALOG MODAL (NEARBY COHESIVE STYLE) */}
      {/* ---------------------------------------------------- */}
      <EditProfileModal />

      {/* ---------------------------------------------------- */}
      {/* 🤝 SCHEDULE SAFE MEETUP MODAL OVERLAY */}
      {/* ---------------------------------------------------- */}
      <ScheduleMeetupModal />

      {/* ---------------------------------------------------- */}
      {/* 🔗 SOCIAL INVITE A FRIEND REFERRAL PROXIMITY DIALOG */}
      {/* ---------------------------------------------------- */}
      <InviteModal />

      {/* ---------------------------------------------------- */}
      {/* 🔔 PREMIUM REDESIGNED NOTIFICATIONS CENTER OVERLAY */}
      {/* ---------------------------------------------------- */}
      <NotificationsModal />

      {/* ---------------------------------------------------- */}
      {/* 💁‍♂️ CUSTOM HELP AND DIRECT SUPPORT ENQUIRY PORTAL */}
      {/* ---------------------------------------------------- */}
      <HelpModal />

      {/* ---------------------------------------------------- */}
      {/* 🔒 MUTUAL FRIENDS NEIGHBOR INSTAGRAM PROFILE DIALOG OVERLAY */}
      {/* ---------------------------------------------------- */}
      <NeighborProfileModal />

      {/* ---------------------------------------------------- */}
      {/* 🔑 ACCOUNT, PRIVACY & CHATS FUNCTIONAL CONFIGURATION OVERLAYS */}
      {/* ---------------------------------------------------- */}
      <AccountModal />

      {/* ---------------------------------------------------- */}
      {/* PERSONAL FRIENDS MODAL                               */}
      {/* ---------------------------------------------------- */}
      <FriendsModal />

      {/* ---------------------------------------------------- */}
      {/* NEIGHBOR FRIENDS MODAL (Check & Connect)             */}
      {/* ---------------------------------------------------- */}
      <NeighborFriendsModal />

      {/* ---------------------------------------------------- */}
      {/* 👥 GLOBAL CONTACTS AND NEARBY INVITE DIALOG MODAL */}
      {/* ---------------------------------------------------- */}
      <ContactsModal />

      {/* ---------------------------------------------------- */}
      {/* 🛡️ SIMULATED OS CONTACTS ACCESS PERMISSION DIALOG OVERLAY */}
      {/* ---------------------------------------------------- */}
      <ContactsPermissionModal />

    </>
  );
}
