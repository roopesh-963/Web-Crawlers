import { useState } from "react";
import { Card } from "../components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "../components/ui/avatar";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { ScrollArea } from "../components/ui/scroll-area";
import { Search, Send, Paperclip, Smile, MoreVertical, Phone, Video } from "lucide-react";
import { mockConversations, mockMessages, mockUsers } from "../data/mockData";
import { motion } from "motion/react";

export default function MessagesPage() {
  const [selectedConversation, setSelectedConversation] = useState(mockConversations[0]);
  const [messageText, setMessageText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSendMessage = () => {
    if (messageText.trim()) {
      // Add message logic here
      setMessageText("");
    }
  };

  const filteredConversations = mockConversations.filter((conv) =>
    conv.user.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="h-screen pt-16 pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto h-full">
        <div className="grid grid-cols-1 md:grid-cols-3 h-full border-x border-border">
          {/* Conversations List - Left Panel */}
          <div className="border-r border-border bg-card hidden md:block">
            <div className="p-4 border-b border-border">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold">Messages</h2>
                <Button size="icon" variant="ghost" className="rounded-full">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search conversations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>

            <ScrollArea className="h-[calc(100vh-12rem)]">
              {filteredConversations.map((conversation) => (
                <motion.button
                  key={conversation.id}
                  whileHover={{ backgroundColor: "var(--accent)" }}
                  onClick={() => setSelectedConversation(conversation)}
                  className={`w-full p-4 flex items-start space-x-3 border-b border-border transition-colors ${
                    selectedConversation.id === conversation.id
                      ? "bg-accent"
                      : "bg-card"
                  }`}
                >
                  <div className="relative">
                    <Avatar className="w-12 h-12">
                      <AvatarImage
                        src={conversation.user.avatar}
                        alt={conversation.user.name}
                      />
                      <AvatarFallback>
                        {conversation.user.name[0]}
                      </AvatarFallback>
                    </Avatar>
                    {conversation.unreadCount > 0 && (
                      <div className="absolute -top-1 -right-1 bg-primary text-primary-foreground rounded-full w-5 h-5 flex items-center justify-center text-xs">
                        {conversation.unreadCount}
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0 text-left">
                    <div className="flex items-center justify-between mb-1">
                      <p className="font-semibold truncate">
                        {conversation.user.name}
                      </p>
                      <span className="text-xs text-muted-foreground">
                        {conversation.timestamp}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">
                      {conversation.lastMessage}
                    </p>
                  </div>
                </motion.button>
              ))}
            </ScrollArea>
          </div>

          {/* Chat Window - Right Panel */}
          <div className="md:col-span-2 flex flex-col bg-background">
            {/* Chat Header */}
            <div className="p-4 border-b border-border bg-card flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <Avatar className="w-10 h-10">
                  <AvatarImage
                    src={selectedConversation.user.avatar}
                    alt={selectedConversation.user.name}
                  />
                  <AvatarFallback>
                    {selectedConversation.user.name[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-semibold">{selectedConversation.user.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedConversation.user.college}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Button size="icon" variant="ghost" className="rounded-full">
                  <Phone className="w-5 h-5" />
                </Button>
                <Button size="icon" variant="ghost" className="rounded-full">
                  <Video className="w-5 h-5" />
                </Button>
                <Button size="icon" variant="ghost" className="rounded-full">
                  <MoreVertical className="w-5 h-5" />
                </Button>
              </div>
            </div>

            {/* Messages */}
            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {mockMessages.map((message) => {
                  const isSent = message.sender.id === mockUsers[1].id;
                  return (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`flex ${isSent ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`flex space-x-2 max-w-[70%] ${
                          isSent ? "flex-row-reverse space-x-reverse" : ""
                        }`}
                      >
                        <Avatar className="w-8 h-8 flex-shrink-0">
                          <AvatarImage
                            src={message.sender.avatar}
                            alt={message.sender.name}
                          />
                          <AvatarFallback>{message.sender.name[0]}</AvatarFallback>
                        </Avatar>

                        <div className={`flex flex-col ${isSent ? "items-end" : ""}`}>
                          <div
                            className={`px-4 py-2 rounded-2xl ${
                              isSent
                                ? "bg-primary text-primary-foreground"
                                : "bg-accent"
                            }`}
                          >
                            <p className="text-sm">{message.content}</p>
                          </div>
                          <span className="text-xs text-muted-foreground mt-1 px-2">
                            {message.timestamp}
                            {isSent && message.read && " · Seen"}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}

                {/* Typing Indicator */}
                <div className="flex items-center space-x-2">
                  <Avatar className="w-8 h-8">
                    <AvatarImage
                      src={selectedConversation.user.avatar}
                      alt={selectedConversation.user.name}
                    />
                    <AvatarFallback>
                      {selectedConversation.user.name[0]}
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-accent px-4 py-2 rounded-2xl">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.2s]" />
                      <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce [animation-delay:0.4s]" />
                    </div>
                  </div>
                </div>
              </div>
            </ScrollArea>

            {/* Message Input */}
            <div className="p-4 border-t border-border bg-card">
              <div className="flex items-end space-x-2">
                <Button size="icon" variant="ghost" className="rounded-full">
                  <Paperclip className="w-5 h-5" />
                </Button>

                <div className="flex-1 bg-accent rounded-3xl px-4 py-2">
                  <Input
                    placeholder="Type a message..."
                    value={messageText}
                    onChange={(e) => setMessageText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        handleSendMessage();
                      }
                    }}
                    className="border-0 bg-transparent focus-visible:ring-0 p-0"
                  />
                </div>

                <Button size="icon" variant="ghost" className="rounded-full">
                  <Smile className="w-5 h-5" />
                </Button>

                <Button
                  size="icon"
                  onClick={handleSendMessage}
                  disabled={!messageText.trim()}
                  className="rounded-full"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
