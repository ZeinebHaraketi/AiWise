
"use client";

import { useEffect, useState } from "react";

type SettingsData = {
  fullName: string;
  email: string;
  role: string;
  appearance: string;
  language: string;
  timezone: string;
  productUpdates: boolean;
  weeklyDigest: boolean;
  securityAlerts: boolean;
};

type SettingsResponse = {
  user: {
    id: string;
    name: string;
    email: string;
    image: string | null;
  };
  preferences: {
    role: string | null;
    appearance: string;
    language: string;
    timezone: string;
    productUpdates: boolean;
    weeklyDigest: boolean;
    securityAlerts: boolean;
  };
};

const defaultSettings: SettingsData = {
  fullName: "",
  email: "",
  role: "",
  appearance: "Dark",
  language: "English",
  timezone: "UTC",
  productUpdates: true,
  weeklyDigest: false,
  securityAlerts: true,
};

export function SettingsWorkspace({
  title = "Make yourself at home.",
  subtitle = "Your workspace, your preferences.",
}: {
  title?: string;
  subtitle?: string;
}) {
  const [settings, setSettings] = useState<SettingsData>(defaultSettings);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">(
    "success",
  );

  useEffect(() => {
    async function loadSettings() {
      try {
        const response = await fetch("/api/settings");

        if (!response.ok) {
          throw new Error("Unable to load your settings.");
        }

        const data: SettingsResponse = await response.json();

        setSettings({
          fullName: data.user.name,
          email: data.user.email,
          role: data.preferences.role ?? "",
          appearance: data.preferences.appearance,
          language: data.preferences.language,
          timezone: data.preferences.timezone,
          productUpdates: data.preferences.productUpdates,
          weeklyDigest: data.preferences.weeklyDigest,
          securityAlerts: data.preferences.securityAlerts,
        });
      } catch (error) {
        console.error("Settings loading error:", error);
        setMessage("Unable to load your settings. Please refresh the page.");
        setMessageType("error");
      } finally {
        setIsLoaded(true);
      }
    }

    loadSettings();
  }, []);

  function updateSetting<K extends keyof SettingsData>(
    key: K,
    value: SettingsData[K],
  ) {
    setSettings((current) => ({
      ...current,
      [key]: value,
    }));

    setMessage("");
  }

  async function saveSettings() {
    setIsSaving(true);
    setMessage("");

    try {
      const response = await fetch("/api/settings", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: settings.fullName,
          role: settings.role.trim() || null,
          appearance: settings.appearance,
          language: settings.language,
          timezone: settings.timezone,
          productUpdates: settings.productUpdates,
          weeklyDigest: settings.weeklyDigest,
          securityAlerts: settings.securityAlerts,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to save your settings.");
      }

      const result: SettingsResponse = data;

      setSettings({
        fullName: result.user.name,
        email: result.user.email,
        role: result.preferences.role ?? "",
        appearance: result.preferences.appearance,
        language: result.preferences.language,
        timezone: result.preferences.timezone,
        productUpdates: result.preferences.productUpdates,
        weeklyDigest: result.preferences.weeklyDigest,
        securityAlerts: result.preferences.securityAlerts,
      });

      setMessage("Your settings have been saved successfully.");
      setMessageType("success");
    } catch (error) {
      console.error("Settings saving error:", error);
      setMessage(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.",
      );
      setMessageType("error");
    } finally {
      setIsSaving(false);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-lg border border-white/[0.07] bg-[#171e30] px-4 py-3 text-sm text-[#f8fafc] outline-none transition-all placeholder:text-[#64748b] focus:border-[#8b5cf6] focus:ring-2 focus:ring-[#8b5cf6]/20 disabled:cursor-not-allowed disabled:opacity-60";

  const labelClass = "text-sm font-medium text-[#cbd5e1]";

  const sectionClass =
    "rounded-xl border border-white/[0.06] bg-[#111827] p-5 sm:p-6";

  if (!isLoaded) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-8 pb-10">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#f8fafc] sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-[#94a3b8]">{subtitle}</p>
        </div>

        <div className="animate-pulse space-y-5">
          <div className="h-48 rounded-xl border border-white/[0.06] bg-[#111827]" />
          <div className="h-64 rounded-xl border border-white/[0.06] bg-[#111827]" />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-8 pb-10">
      {/* Page heading */}
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-[#f8fafc] sm:text-3xl">
          {title}
        </h1>

        <p className="mt-2 text-sm text-[#94a3b8]">{subtitle}</p>
      </div>

      {/* Personal information */}
      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-[#f8fafc]">
          Personal information
        </h2>

        <div className="mt-5 space-y-5">
          <div>
            <label className={labelClass} htmlFor="fullName">
              Full name
            </label>

            <input
              id="fullName"
              type="text"
              value={settings.fullName}
              onChange={(e) => updateSetting("fullName", e.target.value)}
              className={inputClass}
              disabled={isSaving}
            />
          </div>

          <div>
            <label className={labelClass} htmlFor="email">
              Email address
            </label>

            <input
              id="email"
              type="email"
              value={settings.email}
              readOnly
              className={`${inputClass} cursor-not-allowed opacity-70`}
            />

            <p className="mt-2 text-xs text-[#64748b]">
              Your email address is managed by your authentication account.
            </p>
          </div>

          <div>
            <label className={labelClass} htmlFor="role">
              Role
            </label>

            <input
              id="role"
              type="text"
              value={settings.role}
              onChange={(e) => updateSetting("role", e.target.value)}
              placeholder="e.g. Software Engineer"
              className={inputClass}
              disabled={isSaving}
            />
          </div>
        </div>
      </section>

      {/* Workspace preferences */}
      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-[#f8fafc]">
          Workspace preferences
        </h2>

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-3">
          <div>
            <label className={labelClass} htmlFor="appearance">
              Appearance
            </label>

            <select
              id="appearance"
              value={settings.appearance}
              onChange={(e) => updateSetting("appearance", e.target.value)}
              className={inputClass}
              disabled={isSaving}
            >
              <option value="Dark">Dark</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="language">
              Language
            </label>

            <select
              id="language"
              value={settings.language}
              onChange={(e) => updateSetting("language", e.target.value)}
              className={inputClass}
              disabled={isSaving}
            >
              <option value="English">English</option>
              <option value="French">French</option>
              <option value="Arabic">Arabic</option>
            </select>
          </div>

          <div>
            <label className={labelClass} htmlFor="timezone">
              Time zone
            </label>

            <select
              id="timezone"
              value={settings.timezone}
              onChange={(e) => updateSetting("timezone", e.target.value)}
              className={inputClass}
              disabled={isSaving}
            >
              <option value="UTC">UTC</option>
              <option value="Europe/Paris">Europe/Paris</option>
              <option value="Africa/Tunis">Africa/Tunis</option>
              <option value="America/New_York">America/New_York</option>
            </select>
          </div>
        </div>

        <div className="mt-7 space-y-5">
          <PreferenceToggle
            title="Product updates"
            description="Receive news about new AIWISE features and improvements."
            checked={settings.productUpdates}
            onChange={(value) => updateSetting("productUpdates", value)}
            disabled={isSaving}
          />

          <PreferenceToggle
            title="Weekly activity digest"
            description="Get a summary of your workspace activity every week."
            checked={settings.weeklyDigest}
            onChange={(value) => updateSetting("weeklyDigest", value)}
            disabled={isSaving}
          />

          <PreferenceToggle
            title="Security alerts"
            description="Receive notifications about important security events."
            checked={settings.securityAlerts}
            onChange={(value) => updateSetting("securityAlerts", value)}
            disabled={isSaving}
          />
        </div>
      </section>

      {/* Security */}
      <section className={sectionClass}>
        <h2 className="text-base font-semibold text-[#f8fafc]">Security</h2>

        <p className="mt-4 text-sm leading-6 text-[#94a3b8]">
          Your account sign-in is managed securely through AIWISE
          authentication. Additional security options will be available here
          in a future update.
        </p>
      </section>

      {/* Save changes */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <p
          role="status"
          aria-live="polite"
          className={`text-sm ${
            messageType === "error" ? "text-red-400" : "text-emerald-400"
          }`}
        >
          {message}
        </p>

        <button
          type="button"
          onClick={saveSettings}
          disabled={isSaving}
          className="rounded-lg bg-[#8b5cf6] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#7c3aed] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSaving ? "Saving..." : "Save changes"}
        </button>
      </div>
    </div>
  );
}

function PreferenceToggle({
  title,
  description,
  checked,
  onChange,
  disabled = false,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-sm font-medium text-[#e2e8f0]">{title}</p>

        <p className="mt-1 text-xs leading-5 text-[#94a3b8]">
          {description}
        </p>
      </div>

      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={`relative mt-0.5 flex h-5 w-9 shrink-0 items-center rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
          checked ? "bg-[#8b5cf6]" : "bg-[#334155]"
        }`}
      >
        <span
          className={`h-3.5 w-3.5 rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-[18px]" : "translate-x-[3px]"
          }`}
        />
      </button>
    </div>
  );
}
