"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Copy, Check } from "lucide-react";
import { useUploadThing } from "@/lib/uploadthing";

type ProfileData = {
  id: string;
  name: string;
  email: string;
  image: string | null;
  createdAt: string;
};

type ProfileResponse = {
  user: ProfileData;
  preferences: {
    role: string | null;
  };
};

type ApiError = {
  error: string;
};

export function ProfileWorkspace() {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [role, setRole] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [isCopied, setIsCopied] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const { startUpload, isUploading } = useUploadThing("profilePicture", {
    onClientUploadComplete: (res) => {
      const imageUrl = res[0]?.serverData?.imageUrl;

      if (imageUrl) {
        setProfile((current) =>
          current ? { ...current, image: imageUrl } : current,
        );

        setMessage("Profile picture updated successfully.");
        setIsError(false);
      }
    },

    onUploadError: (error) => {
      setMessage(error.message);
      setIsError(true);
    },
  });

  useEffect(() => {
    async function loadProfile() {
      try {
        const response = await fetch("/api/settings");

        if (!response.ok) {
          throw new Error("Unable to load your profile.");
        }

        const data: ProfileResponse = await response.json();

        setProfile(data.user);
        setRole(data.preferences.role ?? "");
      } catch (error) {
        console.error("Profile loading error:", error);
        setMessage("Unable to load your profile. Please refresh the page.");
        setIsError(true);
      } finally {
        setIsLoaded(true);
      }
    }

    loadProfile();
  }, []);

  async function saveProfile() {
    if (!profile) return;

    setIsSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profile.name,
          role: role.trim() || null,
        }),
      });

      const data: ProfileResponse | ApiError = await response.json();

      if (!response.ok) {
        throw new Error(
          "error" in data ? data.error : "Unable to update your profile.",
        );
      }

      if (!("user" in data) || !("preferences" in data)) {
        throw new Error("Invalid server response.");
      }

      setProfile(data.user);
      setRole(data.preferences.role ?? "");
      setMessage("Your profile has been updated successfully.");
      setIsError(false);
    } catch (error) {
      console.error("Profile saving error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setIsError(true);
    } finally {
      setIsSaving(false);
    }
  }

  async function copyAccountId() {
    try {
      await navigator.clipboard.writeText(profile?.id ?? "");
      setIsCopied(true);

      window.setTimeout(() => {
        setIsCopied(false);
      }, 2000);
    } catch (error) {
      console.error("Unable to copy account ID:", error);
      setMessage("Unable to copy account ID.");
      setIsError(true);
    }
  }

  async function handleImageChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setMessage("Please select a valid image.");
      setIsError(true);
      event.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setMessage("Image size must not exceed 2 MB.");
      setIsError(true);
      event.target.value = "";
      return;
    }

    setMessage("");

    try {
      await startUpload([file]);
    } catch (error) {
      console.error("Profile image upload error:", error);
      setMessage("Unable to upload your profile picture.");
      setIsError(true);
    } finally {
      event.target.value = "";
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-white/[0.07] bg-[#171e30] px-4 py-3 text-sm text-[#f8fafc] outline-none transition-all placeholder:text-[#64748b] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20 disabled:opacity-60";

  const labelClass = "text-sm font-medium text-[#cbd5e1]";

  const sectionClass =
    "rounded-xl border border-white/[0.06] bg-[#111827] p-5 sm:p-6";

  if (!isLoaded) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-semibold text-[#f8fafc] sm:text-3xl">
            My profile
          </h1>
          <p className="mt-2 text-sm text-[#94a3b8]">
            Manage your personal identity on AIWISE.
          </p>
        </div>

        <div className="h-64 animate-pulse rounded-xl bg-[#111827]" />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="mx-auto w-full max-w-5xl">
        <h1 className="text-2xl font-semibold text-[#f8fafc]">My profile</h1>
        <p className="mt-4 text-sm text-red-400">
          {message || "Unable to load your profile."}
        </p>
      </div>
    );
  }

  const initials = profile.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const createdDate = new Date(profile.createdAt);

  const completionItems = [
    Boolean(profile.image),
    Boolean(profile.name.trim()),
    Boolean(role.trim()),
  ];

  const completedItems = completionItems.filter(Boolean).length;

  const profileCompletion = Math.round(
    (completedItems / completionItems.length) * 100,
  );

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 pb-10">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#f8fafc] sm:text-3xl">
          My profile
        </h1>
        <p className="mt-2 text-sm text-[#94a3b8]">
          Manage your personal identity on AIWISE.
        </p>
      </div>

      {/* Profile overview */}

      {/* Profile overview */}
      <section className="overflow-hidden rounded-2xl border border-white/[0.06] bg-[#111827]">
        {/* Cover banner */}
        <div className="relative h-36 overflow-hidden bg-gradient-to-r from-[#4c1d95] via-[#6d28d9] to-[#0891b2] sm:h-44">
          <div className="absolute -right-10 -top-24 h-64 w-64 rounded-full border border-white/10" />
          <div className="absolute -right-2 -top-16 h-48 w-48 rounded-full border border-white/10" />
          <div className="absolute -bottom-24 left-1/3 h-48 w-48 rounded-full bg-cyan-300/20 blur-3xl" />
          <div className="absolute -left-16 -top-16 h-48 w-48 rounded-full bg-purple-300/20 blur-3xl" />

          <div className="absolute right-5 top-5 rounded-full border border-white/20 bg-black/10 px-3 py-1.5 text-xs font-medium text-white/80 backdrop-blur-md">
            AIWISE MEMBER
          </div>
        </div>

        {/* Profile identity */}
        <div className="relative px-5 pb-6 sm:px-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
            <div className="relative w-fit">
              {profile.image ? (
                <img
                  src={profile.image}
                  alt="Profile avatar"
                  className="h-24 w-24 rounded-2xl border-4 border-[#111827] bg-[#171e30] object-cover sm:h-28 sm:w-28"
                />
              ) : (
                <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-[#111827] bg-[#292044] text-2xl font-semibold text-[#c4b5fd] sm:h-28 sm:w-28">
                  {initials}
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isUploading}
                aria-label="Change profile picture"
                className="absolute -bottom-1 -right-1 flex h-9 w-9 items-center justify-center rounded-full border-2 border-[#111827] bg-[#8b5cf6] text-white shadow-lg transition hover:bg-[#7c3aed] disabled:opacity-60"
              >
                {isUploading ? "..." : <Camera size={16} />}
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleImageChange}
                className="hidden"
                disabled={isUploading}
              />
            </div>

            <div className="pb-1 sm:flex-1 sm:pl-2">
              <h2 className="text-xl font-semibold tracking-tight text-[#f8fafc] sm:text-2xl">
                {profile.name}
              </h2>
              <p className="mt-1 text-sm text-[#94a3b8]">{profile.email}</p>
              <p className="mt-2 text-xs text-[#a78bfa]">
                {isUploading
                  ? "Uploading profile picture..."
                  : "Click the camera icon to update your photo"}
              </p>

              <div className="mt-4 max-w-sm">
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#94a3b8]">
                    Profile completion
                  </span>
                  <span className="text-xs font-semibold text-[#c4b5fd]">
                    {profileCompletion}%
                  </span>
                </div>

                <div
                  className="h-1.5 overflow-hidden rounded-full bg-white/10"
                  role="progressbar"
                  aria-label="Profile completion"
                  aria-valuenow={profileCompletion}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#38bdf8] transition-all duration-500"
                    style={{ width: `${profileCompletion}%` }}
                  />
                </div>

                <p className="mt-2 text-xs text-[#64748b]">
                  {completedItems} of 3 profile details completed
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Personal information */}
      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-[#f8fafc]">
          Personal information
        </h2>

        <div className="mt-5 space-y-5">
          <div>
            <label className={labelClass} htmlFor="profile-name">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              value={profile.name}
              onChange={(event) =>
                setProfile({ ...profile, name: event.target.value })
              }
              className={inputClass}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="profile-email">
              Email address
            </label>
            <input
              id="profile-email"
              type="email"
              value={profile.email}
              readOnly
              className={`${inputClass} cursor-not-allowed opacity-70`}
            />
            <p className="mt-2 text-xs text-[#64748b]">
              Your email address is managed by your authentication account.
            </p>
          </div>

          <div>
            <label className={labelClass} htmlFor="profile-role">
              Professional role
            </label>
            <input
              id="profile-role"
              type="text"
              value={role}
              onChange={(event) => setRole(event.target.value)}
              placeholder="e.g. Software Engineer"
              className={inputClass}
              disabled={isSaving}
            />
          </div>
        </div>
      </section>

      {/* Account information */}
      {/* Account information */}
      <section className={sectionClass}>
        <div>
          <h2 className="text-base font-semibold text-[#f8fafc]">
            Account information
          </h2>
          <p className="mt-1 text-sm text-[#64748b]">
            Details about your AIWISE account.
          </p>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {/* Account status */}
          <div className="rounded-xl border border-white/[0.06] bg-[#171e30] p-4">
            <p className="text-xs text-[#94a3b8]">Account status</p>

            <div className="mt-3 flex items-center gap-2">
              <span className="size-2 rounded-full bg-emerald-400 shadow-[0_0_10px_#34d399]" />
              <span className="text-sm font-semibold text-[#f8fafc]">
                Active
              </span>
            </div>
          </div>

          {/* Member since */}
          <div className="rounded-xl border border-white/[0.06] bg-[#171e30] p-4">
            <p className="text-xs text-[#94a3b8]">Member since</p>

            <p className="mt-3 text-sm font-semibold text-[#f8fafc]">
              {Number.isNaN(createdDate.getTime())
                ? "Unavailable"
                : createdDate.toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
            </p>
          </div>

          {/* Account ID */}
          <div className="rounded-xl border border-white/[0.06] bg-[#171e30] p-4 sm:col-span-2 lg:col-span-1">
            <p className="text-xs text-[#94a3b8]">Account ID</p>

            <div className="mt-2 flex items-center gap-2">
              <p
                className="min-w-0 flex-1 truncate font-mono text-xs text-[#cbd5e1]"
                title={profile.id}
              >
                {profile.id}
              </p>

              <button
                type="button"
                onClick={copyAccountId}
                aria-label="Copy account ID"
                title="Copy account ID"
                className="shrink-0 rounded-lg p-2 text-[#94a3b8] transition hover:bg-white/5 hover:text-white"
              >
                {isCopied ? (
                  <Check size={16} className="text-emerald-400" />
                ) : (
                  <Copy size={16} />
                )}
              </button>
            </div>

            {isCopied && (
              <p className="mt-1 text-xs text-emerald-400">
                Account ID copied!
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Save changes */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${isError ? "text-red-400" : "text-emerald-400"}`}
        >
          {message}
        </p>

        <button
          type="button"
          onClick={saveProfile}
          disabled={isSaving}
          className="rounded-lg bg-[#8b5cf6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7c3aed] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}
