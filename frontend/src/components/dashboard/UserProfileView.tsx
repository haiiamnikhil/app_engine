import React, { useEffect, useState } from "react";
import {
  User,
  Mail,
  Calendar,
  Clock,
  Shield,
  Hash,
  Edit2,
  MapPin,
  Link as LinkIcon,
  Code,
  Save,
  X,
  Tag,
} from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { appService } from "../../services/appService";
import { authService } from "../../services/authService";
import Skeleton from "../Skeleton";
import { Card } from "../ui/Card";
import { Badge } from "../ui/Badge";
import { Button } from "../ui/Button";
import { Input } from "../ui/Input";
import { Textarea } from "../ui/Textarea";
import { useToast } from "../../context/ToastContext";

const UserProfileView: React.FC = () => {
  const { user, token, login } = useAuth();
  const { success, error } = useToast();
  const [stats, setStats] = useState({
    totalApps: 0,
    totalDeployments: 0, // Mocked for now
    uptime: "99.9%", // Mocked
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    bio: "",
    skills: "",
  });

  useEffect(() => {
    if (user) {
      setProfileData({
        bio: user.bio || "",
        skills: user.skills?.join(", ") || "",
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchStats = async () => {
      if (user) {
        try {
          const response = await appService.getApplications(
            user.id,
            user.email,
            1,
            1
          );
          setStats((prev) => ({
            ...prev,
            totalApps: response.total,
            totalDeployments: response.total * 3, // Mock estimation
          }));
        } catch (error) {
          console.error("Failed to fetch stats", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchStats();
  }, [user]);

  const handleSaveProfile = async () => {
    setIsSaving(true);
    try {
      const skillsArray = profileData.skills
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      const updatedUser = await authService.updateProfile({
        bio: profileData.bio,
        skills: skillsArray,
      });

      if (token) {
        login(token, updatedUser);
      }
      success("Profile updated successfully");
      setIsEditing(false);
    } catch (err) {
      console.error("Failed to update profile", err);
      error("Failed to update profile");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="space-y-8 animate-enter">
      {/* Profile Header & Cover */}
      <div className="relative">
        {/* Cover Image */}
        <div className="h-48 w-full rounded-3xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 overflow-hidden relative">
          <div className="absolute inset-0 bg-black/10"></div>
          <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        </div>

        {/* Profile Info Card */}
        <div className="mx-6 -mt-20 relative z-10">
          <Card className="p-6 sm:p-8 backdrop-blur-xl bg-white/90 dark:bg-[#1a1d2d]/90 border-white/20 dark:border-white/10 shadow-xl">
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6">
              {/* Avatar */}
              <div className="relative -mt-20 sm:-mt-24 mb-2 sm:mb-0">
                <div className="h-32 w-32 rounded-3xl bg-white dark:bg-[#1a1d2d] p-1.5 shadow-xl ring-1 ring-black/5 dark:ring-white/10">
                  <div className="h-full w-full rounded-2xl bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white text-5xl font-bold shadow-inner">
                    {user.username.charAt(0).toUpperCase()}
                  </div>
                </div>
                <div className="absolute bottom-2 right-2 h-6 w-6 bg-emerald-500 border-4 border-white dark:border-[#1a1d2d] rounded-full"></div>
              </div>

              {/* Basic Info */}
              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-3">
                  <h1 className="text-3xl font-bold text-gray-900 dark:text-white tracking-tight truncate">
                    {user.username}
                  </h1>
                  <Badge
                    variant={user.role === "admin" ? "primary" : "secondary"}
                    className="capitalize"
                  >
                    {user.role}
                  </Badge>
                </div>
                <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <Mail className="h-4 w-4" />
                    {user.email}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" />
                    San Francisco, CA {/* Mocked location */}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="h-4 w-4" />
                    Joined {formatDate(user.created_at)}
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 w-full sm:w-auto mt-4 sm:mt-0">
                {isEditing ? (
                  <>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        setIsEditing(false);
                        setProfileData({
                          bio: user.bio || "",
                          skills: user.skills?.join(", ") || "",
                        });
                      }}
                      disabled={isSaving}
                    >
                      <X className="h-4 w-4 mr-2" />
                      Cancel
                    </Button>
                    <Button onClick={handleSaveProfile} isLoading={isSaving}>
                      <Save className="h-4 w-4 mr-2" />
                      Save Changes
                    </Button>
                  </>
                ) : (
                  <Button
                    variant="secondary"
                    className="flex-1 sm:flex-none"
                    onClick={() => setIsEditing(true)}
                  >
                    <Edit2 className="h-4 w-4 mr-2" />
                    Edit Profile
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - About & Skills */}
        <div className="lg:col-span-2 space-y-8">
          {/* About Section */}
          <Card className="p-8">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <User className="h-5 w-5 text-indigo-500" />
              About
            </h3>
            {isEditing ? (
              <Textarea
                value={profileData.bio}
                onChange={(e) =>
                  setProfileData({ ...profileData, bio: e.target.value })
                }
                placeholder="Tell us a little about yourself..."
                rows={4}
                className="w-full"
              />
            ) : (
              <div className="prose dark:prose-invert max-w-none text-gray-600 dark:text-gray-300">
                {user.bio ? (
                  <p>{user.bio}</p>
                ) : (
                  <p className="text-gray-400 italic">
                    No bio provided yet. Click "Edit Profile" to add a bio.
                  </p>
                )}
              </div>
            )}
          </Card>

          {/* Skills Section */}
          <Card className="p-8">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Code className="h-5 w-5 text-violet-500" />
              Skills & Technologies
            </h3>
            {isEditing ? (
              <Input
                value={profileData.skills}
                onChange={(e) =>
                  setProfileData({ ...profileData, skills: e.target.value })
                }
                placeholder="React, TypeScript, Node.js (comma separated)"
                icon={<Tag className="h-4 w-4 text-violet-500" />}
              />
            ) : (
              <>
                {user.skills && user.skills.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill) => (
                      <Badge
                        key={skill}
                        variant="secondary"
                        className="px-3 py-1 text-sm"
                      >
                        {skill}
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 bg-gray-50 dark:bg-white/5 rounded-xl border border-dashed border-gray-200 dark:border-white/10">
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                      No skills listed yet
                    </p>
                  </div>
                )}
              </>
            )}
          </Card>

          {/* Activity Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <Card className="p-6 hover:scale-[1.02] transition-transform duration-300 bg-gradient-to-br from-indigo-50 to-white dark:from-indigo-900/10 dark:to-[#1a1d2d]">
              <div className="flex flex-col">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Applications
                </p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-4xl font-bold text-indigo-600 dark:text-indigo-400 mt-2">
                    {stats.totalApps}
                  </p>
                )}
              </div>
            </Card>
            <Card className="p-6 hover:scale-[1.02] transition-transform duration-300 bg-gradient-to-br from-violet-50 to-white dark:from-violet-900/10 dark:to-[#1a1d2d]">
              <div className="flex flex-col">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Deployments
                </p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-4xl font-bold text-violet-600 dark:text-violet-400 mt-2">
                    {stats.totalDeployments}
                  </p>
                )}
              </div>
            </Card>
            <Card className="p-6 hover:scale-[1.02] transition-transform duration-300 bg-gradient-to-br from-emerald-50 to-white dark:from-emerald-900/10 dark:to-[#1a1d2d]">
              <div className="flex flex-col">
                <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  Uptime
                </p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-4xl font-bold text-emerald-600 dark:text-emerald-400 mt-2">
                    {stats.uptime}
                  </p>
                )}
              </div>
            </Card>
          </div>
        </div>

        {/* Right Column - Details */}
        <div className="space-y-8">
          {/* Account Details */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <Shield className="h-5 w-5 text-emerald-500" />
              Account Information
            </h3>
            <div className="space-y-6">
              <div className="group">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  <Hash className="h-4 w-4" />
                  User ID
                </div>
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-black/20 rounded-lg border border-gray-100 dark:border-white/5 font-mono text-xs text-gray-600 dark:text-gray-300 break-all">
                  {user.id}
                </div>
              </div>

              <div className="group">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  <Mail className="h-4 w-4" />
                  Email Address
                </div>
                <p className="text-gray-900 dark:text-white font-medium pl-1">
                  {user.email}
                </p>
              </div>

              <div className="group">
                <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                  <Calendar className="h-4 w-4" />
                  Member Since
                </div>
                <p className="text-gray-900 dark:text-white font-medium pl-1">
                  {formatDate(user.created_at)}
                </p>
              </div>

              {user.updated_at && (
                <div className="group">
                  <div className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">
                    <Clock className="h-4 w-4" />
                    Last Updated
                  </div>
                  <p className="text-gray-900 dark:text-white font-medium pl-1">
                    {formatDate(user.updated_at)}
                  </p>
                </div>
              )}
            </div>
          </Card>

          {/* Connected Accounts (Mock) */}
          <Card className="p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
              <LinkIcon className="h-5 w-5 text-blue-500" />
              Connected Accounts
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-black text-white flex items-center justify-center">
                    <svg
                      className="h-4 w-4"
                      fill="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                    </svg>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    GitHub
                  </span>
                </div>
                <Badge variant="success" className="text-xs">
                  Connected
                </Badge>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center">
                    <span className="font-bold text-xs">G</span>
                  </div>
                  <span className="font-medium text-gray-900 dark:text-white">
                    Google
                  </span>
                </div>
                <Button size="sm" variant="secondary" className="h-8 text-xs">
                  Connect
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default UserProfileView;
