import { Suspense } from 'react';
import { AnimatePresence } from 'motion/react';
import { PremiumChatRoom } from '../../features/chat/components/PremiumChatRoom';
import { useNearbyRuntime } from '../context/NearbyRuntimeContext';
import { useComposerText } from '../../features/chat/composerText';
import { useTypingIndicatorPublisher } from '../../features/chat/hooks/useTypingIndicatorPublisher';

export default function ChatRoomOverlay() {
    const {
    neighbors,
    setSelectedNeighbor,
    selectedNeighbor,
    chatLimit,
    setChatLimit,
    pendingFriendRequests,
    sentFriendRequestIds,
    chatFileRef,
    setViewingNeighborProfile,
    handleGalleryUploadForChat,
    chatMessages,
    setChatMessages,
    currentUser,
    isAiTyping,
    customChatBg,
    setCustomChatBg,
    customChatFont,
    friendIds,
    appTheme,
    setAudioFeedback,
    replyingToMessage,
    setReplyingToMessage,
    showForwardModal,
    setShowForwardModal,
    blockedNeighborIds,
    mutedNeighborIds,
    isRecordingVoice,
    voiceDuration,
    playingVoiceId,
    triggerBeep,
    playVoiceNote,
    startCall,
    sendMessage,
    handleReaction,
    handleDeleteForMe,
    handleDeleteForEveryone,
    startCamera,
    startRecordingVoice,
    stopAndSendVoice,
    cancelRecordingVoice,
    handleAddNewFriend,
    handleAcceptFriendRequest,
    handleToggleBlockNeighbor,
    handleToggleMuteNeighbor,
    handleExportChat,
  } = useNearbyRuntime();

  /**
   * The message box's text, subscribed to directly.
   *
   * This is the whole point of features/chat/composerText.ts. Subscribing here —
   * inside the chat overlay, which is the only thing on screen while someone is
   * typing — means a keystroke re-renders the chat and nothing else. It used to
   * be root state consumed by the app-wide context, so every character re-rendered
   * every tab, modal, nav bar and overlay in the app.
   *
   * The returned pair is a drop-in for `useState`, so every call site below is
   * unchanged.
   */
  const [textInput, setTextInput] = useComposerText();

  // Tells the other side that you are typing. It lives here, next to the text it
  // watches, rather than in the root controller — a publisher that subscribes to
  // every keystroke cannot itself sit above the whole app.
  useTypingIndicatorPublisher({
    currentUser,
    selectedNeighbor,
    selectedNeighborId: selectedNeighbor?.id,
    textInput,
  });

  return (
    <>
      {/* ---------------------------------------------------- */}
      {/* IMMERSIVE CHAT ROOM VIEW (Active Message Thread Overlay) */}
      {/* ---------------------------------------------------- */}
      <AnimatePresence>
        {selectedNeighbor && (
          <Suspense fallback={
            <div className="absolute inset-0 z-40 bg-[#F7F8FA] dark:bg-[#111315] flex flex-col items-center justify-center space-y-4">
              <div className="w-10 h-10 border-4 border-[#0F8A5F]/20 border-t-[#0F8A5F] rounded-full animate-spin"></div>
              <p className="text-neutral-500 text-xs ">Opening safe direct channel...</p>
            </div>
          }>
            <PremiumChatRoom
              selectedNeighbor={selectedNeighbor}
              setSelectedNeighbor={setSelectedNeighbor}
              currentUser={currentUser}
              chatMessages={chatMessages}
              setChatMessages={setChatMessages}
              neighbors={neighbors}
              isAiTyping={isAiTyping}
              appTheme={appTheme}
              customChatBg={customChatBg}
              setCustomChatBg={setCustomChatBg}
              customChatFont={customChatFont}
              setViewingNeighborProfile={setViewingNeighborProfile}
              startCall={startCall}
              mutedNeighborIds={mutedNeighborIds}
              handleToggleMuteNeighbor={handleToggleMuteNeighbor}
              blockedNeighborIds={blockedNeighborIds}
              handleToggleBlockNeighbor={handleToggleBlockNeighbor}
              handleExportChat={handleExportChat}
              friendIds={friendIds}
              sentFriendRequestIds={sentFriendRequestIds}
              pendingFriendRequests={pendingFriendRequests}
              handleAcceptFriendRequest={handleAcceptFriendRequest}
              handleAddNewFriend={handleAddNewFriend}
              chatLimit={chatLimit}
              setChatLimit={setChatLimit}
              sendMessage={sendMessage}
              startRecordingVoice={startRecordingVoice}
              stopAndSendVoice={stopAndSendVoice}
              cancelRecordingVoice={cancelRecordingVoice}
              isRecordingVoice={isRecordingVoice}
              voiceDuration={voiceDuration}
              playingVoiceId={playingVoiceId}
              playVoiceNote={playVoiceNote}
              replyingToMessage={replyingToMessage}
              setReplyingToMessage={setReplyingToMessage}
              handleReaction={handleReaction}
              handleDeleteForMe={handleDeleteForMe}
              handleDeleteForEveryone={handleDeleteForEveryone}
              showForwardModal={showForwardModal}
              setShowForwardModal={setShowForwardModal}
              startCamera={startCamera}
              handleGalleryUploadForChat={handleGalleryUploadForChat}
              chatFileRef={chatFileRef}
              textInput={textInput}
              setTextInput={setTextInput}
              triggerBeep={triggerBeep}
              setAudioFeedback={setAudioFeedback}
            />
          </Suspense>
        )}

        {/* A SECOND, COMPLETE CHAT ROOM LIVED HERE — 971 lines of JSX, disabled with
        `false &&`. It was never rendered, but it was compiled, shipped, and
        maintained: every change to the chat room invited the question of
        whether it applied to this one too, and the answer was always no.

        The real chat room is PremiumChatRoom, rendered above. This was the
        older copy of it, kept as a fallback that was never taken. Deleted so
        there is one chat room in this product, not two. */}
      </AnimatePresence>
    </>
  );
}
