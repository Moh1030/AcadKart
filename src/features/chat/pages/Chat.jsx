import { Link } from 'react-router-dom';
import { Package } from 'lucide-react';
import { formatPrice } from '@/utils/format';
import { motion } from 'framer-motion';

import ChatSkeleton from '@/features/chat/components/ChatSkeleton';
import ConversationList from '@/features/chat/components/ConversationList';
import ChatHeader from '@/features/chat/components/ChatHeader';
import MessageThread from '@/features/chat/components/MessageThread';
import MessageInput from '@/features/chat/components/MessageInput';
import ReportUserModal from '@/features/reports/components/ReportUserModal';
import EmptyState from '@/features/chat/components/EmptyState';
import useChatPage from '@/features/chat/hooks/useChatPage';


/**
 * Orchestrator page for chat messaging. Renders Sidebar lists and active thread messages.
 */
export default function Chat() {
  const {
    user,
    loading,
    conversations,
    activeConversationId,
    setActiveConversationId,
    activeConv,
    activeMessages,
    otherParty,
    otherVerified,
    input,
    setInput,
    menuOpen,
    setMenuOpen,
    reportOpen,
    setReportOpen,
    reportReason,
    setReportReason,
    reportSubmitting,
    messagesEndRef,
    menuRef,
    handleSend,
    handleMarkUnread,
    handleDeleteChat,
    handleReportSubmit,
  } = useChatPage();

  if (loading) return <ChatSkeleton />;
  if (!user) return null;

  const showThread = activeConversationId && activeConv;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-7xl mx-auto px-0 md:px-6 py-0 md:py-8"
    >
      <div className="md:card bg-white border border-gray-100 shadow-xl shadow-gray-200/20 overflow-hidden h-[calc(100vh-4.5rem)] md:h-[calc(100vh-10rem)] rounded-3xl flex text-left">
        <ConversationList
          conversations={conversations}
          activeConversationId={activeConversationId}
          setActiveConversationId={setActiveConversationId}
          user={user}
          showThread={showThread}
        />

        <div className={`${showThread ? 'flex' : 'hidden md:flex'} flex-1 flex-col bg-gray-50/30`}>
          {activeConv ? (
            <>
              <ChatHeader
                onBack={() => setActiveConversationId(null)}
                otherParty={otherParty}
                isVerified={otherParty ? otherVerified[otherParty.id] : false}
                onMenuToggle={() => setMenuOpen((v) => !v)}
                menuOpen={menuOpen}
                menuRef={menuRef}
                activeConv={activeConv}
                onMarkUnread={handleMarkUnread}
                onDeleteChat={handleDeleteChat}
                onReportClick={() => {
                  setMenuOpen(false);
                  setReportOpen(true);
                }}
              />

              <Link
                to={`/listing/${activeConv.listingId}`}
                className="flex items-center gap-4 px-5 py-3.5 bg-gray-50/80 border-b border-gray-100 hover:bg-gray-100/50 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl overflow-hidden bg-white shrink-0 border border-gray-200/60 shadow-sm">
                  <img src={activeConv.listingImage || 'https://images.unsplash.com/photo-1584824486509-112e4181ff6b?auto=compress&cs=tinysrgb&w=100'} alt={activeConv.listingTitle} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-body-xs font-bold text-gray-900 truncate">{activeConv.listingTitle}</p>
                  <p className="text-body-xs text-indigo-600 font-bold mt-0.5">{formatPrice(activeConv.listingPrice)}</p>
                </div>
                <Package className="w-4.5 h-4.5 text-gray-400 shrink-0" />
              </Link>

              <MessageThread
                activeMessages={activeMessages}
                messagesEndRef={messagesEndRef}
                userId={user.id}
              />

              <MessageInput
                onSubmit={handleSend}
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
            </>
          ) : (
            <EmptyState />
          )}
        </div>
      </div>

      <ReportUserModal
        isOpen={reportOpen}
        onClose={() => {
          setReportOpen(false);
          setReportReason('');
        }}
        otherParty={otherParty}
        reportReason={reportReason}
        setReportReason={setReportReason}
        reportSubmitting={reportSubmitting}
        onSubmit={handleReportSubmit}
      />
    </motion.div>
  );
}
