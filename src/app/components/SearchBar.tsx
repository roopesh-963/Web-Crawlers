import { useEffect, useState } from "react";
import { Input } from "./ui/input";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { Search, X, TrendingUp } from "lucide-react";
import { mockUsers } from "../data/mockData";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useAuth } from "../contexts/AuthContext";
import { apiRequest } from "../lib/api";

interface SearchBarProps {
  placeholder?: string;
  onClose?: () => void;
}

export default function SearchBar({ placeholder = "Search...", onClose }: SearchBarProps) {
  const { token } = useAuth();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredResources, setFilteredResources] = useState<any[]>([]);

  const filteredUsers = mockUsers.filter((user) =>
    user.name.toLowerCase().includes(query.toLowerCase())
  );

  useEffect(() => {
    let mounted = true;
    async function run() {
      if (!query.trim()) {
        setFilteredResources([]);
        return;
      }
      try {
        const data = await apiRequest<{ resources: any[] }>(
          `/resources?query=${encodeURIComponent(query)}&sort=latest`,
          {},
          token
        );
        if (mounted) setFilteredResources(data.resources || []);
      } catch {
        if (mounted) setFilteredResources([]);
      }
    }
    run();
    return () => {
      mounted = false;
    };
  }, [query, token]);

  const hasResults = query.length > 0 && (filteredUsers.length > 0 || filteredResources.length > 0);

  const handleClose = () => {
    setQuery("");
    setIsOpen(false);
    onClose?.();
  };

  return (
    <div className="relative">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          type="text"
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            onClick={handleClose}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7"
          >
            <X className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Search Results Dropdown */}
      <AnimatePresence>
        {isOpen && query.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 left-0 right-0 z-50"
          >
            <Card className="max-h-96 overflow-auto shadow-lg">
              <CardContent className="p-2">
                {hasResults ? (
                  <>
                    {/* Users */}
                    {filteredUsers.length > 0 && (
                      <div className="mb-3">
                        <p className="text-xs font-semibold text-muted-foreground px-3 py-2">
                          People
                        </p>
                        {filteredUsers.slice(0, 3).map((user) => (
                          <Link
                            key={user.id}
                            to={`/profile/${user.id}`}
                            onClick={handleClose}
                            className="flex items-center space-x-3 p-3 rounded-lg hover:bg-accent transition-colors"
                          >
                            <Avatar className="w-10 h-10">
                              <AvatarImage src={user.avatar} alt={user.name} />
                              <AvatarFallback>{user.name[0]}</AvatarFallback>
                            </Avatar>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium truncate">{user.name}</p>
                              <p className="text-sm text-muted-foreground truncate">
                                {user.college}
                              </p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    )}

                    {/* Resources */}
                    {filteredResources.length > 0 && (
                      <div>
                        <p className="text-xs font-semibold text-muted-foreground px-3 py-2">
                          Resources
                        </p>
                        {filteredResources.slice(0, 3).map((resource) => (
                          <Link
                            key={resource.id}
                            to={`/resource/${resource.id}`}
                            onClick={handleClose}
                            className="block p-3 rounded-lg hover:bg-accent transition-colors"
                          >
                            <p className="font-medium line-clamp-1 mb-1">
                              {resource.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {resource.subject} · {resource.uploadedBy.name}
                            </p>
                          </Link>
                        ))}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-8 text-center">
                    <Search className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
                    <p className="text-muted-foreground">No results found</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Try searching for people, resources, or classes
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Trending searches when focused but no query */}
        {isOpen && query.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute top-full mt-2 left-0 right-0 z-50"
          >
            <Card className="shadow-lg">
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <TrendingUp className="w-4 h-4 text-primary" />
                  <p className="text-sm font-semibold">Trending Searches</p>
                </div>
                <div className="space-y-2">
                  {[
                    "Machine Learning",
                    "Calculus Notes",
                    "Physics Study Guide",
                    "Organic Chemistry",
                  ].map((term, index) => (
                    <button
                      key={index}
                      onClick={() => setQuery(term)}
                      className="block w-full text-left px-3 py-2 rounded-lg hover:bg-accent transition-colors text-sm"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40"
          onClick={handleClose}
        />
      )}
    </div>
  );
}
