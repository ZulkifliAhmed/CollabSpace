import { useState, useEffect, useRef } from "react";
import { postmanProjectSeed, postmanTaskSeed, postmanMeetingSeeds, mergePostmanMeetingSeeds, chatMessageExample, getProfileExampleFields } from "../data/postmanExamples/postmanData";

function applyPostmanSeedMigration(key, savedValue, seedValue) {
  const migrationKey = `collabspace_postman_seed_v3_${key}`;
  if (localStorage.getItem(migrationKey) === "1") return savedValue;
  const supportedKeys = ["collabspace_projects", "collabspace_tasks", "collabspace_meetings", "collabspace_chats_threads", "collabspace_profile"];
  if (!supportedKeys.includes(key)) return savedValue;

  let migrated = savedValue;
  if (key === "collabspace_projects" && Array.isArray(savedValue) && postmanProjectSeed) {
    if (!savedValue.some((project) => project?.name === postmanProjectSeed.name)) migrated = [...savedValue, postmanProjectSeed];
  }
  if (key === "collabspace_tasks" && Array.isArray(savedValue) && postmanTaskSeed) {
    if (!savedValue.some((task) => task?.id === postmanTaskSeed.id || task?.title === postmanTaskSeed.title)) migrated = [...savedValue, postmanTaskSeed];
  }
  if (key === "collabspace_meetings" && Array.isArray(savedValue) && postmanMeetingSeeds.length) {
    migrated = mergePostmanMeetingSeeds(savedValue);
  }
  if (key === "collabspace_chats_threads" && savedValue && typeof savedValue === "object" && !Array.isArray(savedValue) && chatMessageExample.message) {
    const channel = "UI Dashboard Project";
    const current = savedValue[channel] || [];
    if (!current.some((message) => message?.id === "postman-example-message")) {
      migrated = {
        ...savedValue,
        [channel]: [...current, { id: "postman-example-message", text: chatMessageExample.message, time: "5:25 pm", mine: false, author: "Ahmed", img: 12 }],
      };
    }
  }
  if (key === "collabspace_profile" && savedValue && typeof savedValue === "object" && !Array.isArray(savedValue)) {
    const fields = getProfileExampleFields();
    const defaults = { name: "Mohamed Salah", job: ["Senior UI/UX Designer", "UI/UX Designer"], phone: "+20 (123) 456-9878", experience: "6 Years" };
    const replacements = {
      name: fields.name,
      job: fields.job_title,
      phone: fields.phone,
      experience: fields.years_of_experience ? `${fields.years_of_experience} Years` : undefined,
    };
    const next = { ...(seedValue || {}), ...savedValue };
    Object.entries(defaults).forEach(([field, defaultText]) => {
      const isDefault = Array.isArray(defaultText) ? defaultText.includes(next[field]) : next[field] === defaultText;
      if ((isDefault || !next[field]) && replacements[field]) next[field] = replacements[field];
    });
    migrated = next;
  }
  localStorage.setItem(migrationKey, "1");
  return migrated;
}

function usePersistentState(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      const fallback = typeof initialValue === "function" ? initialValue() : initialValue;
      if (saved !== null) {
        const parsed = JSON.parse(saved);
        if (key === "collabspace_projects" && Array.isArray(parsed) && parsed.length === 0 && !localStorage.getItem("collabspace_projects_seed_migrated")) {
          localStorage.setItem("collabspace_projects_seed_migrated", "1");
          return fallback;
        }
        if (key === "collabspace_tasks" && Array.isArray(parsed) && parsed.length === 0 && !localStorage.getItem("collabspace_tasks_seed_migrated")) {
          localStorage.setItem("collabspace_tasks_seed_migrated", "1");
          return fallback;
        }
        return applyPostmanSeedMigration(key, parsed, fallback);
      }
      return fallback;
    } catch {
      return typeof initialValue === "function" ? initialValue() : initialValue;
    }
  });

  const valueRef = useRef(value);
  useEffect(() => { valueRef.current = value; }, [value]);

  useEffect(() => {
    const syncValue = (nextValue) => {
      try {
        if (JSON.stringify(valueRef.current) !== JSON.stringify(nextValue)) setValue(nextValue);
      } catch {
        setValue(nextValue);
      }
    };
    const onStorage = (event) => {
      if (event.key !== key) return;
      if (event.newValue === null) syncValue(typeof initialValue === "function" ? initialValue() : initialValue);
      else {
        try { syncValue(JSON.parse(event.newValue)); } catch { /* Ignore malformed external storage data. */ }
      }
    };
    const onLocalChange = (event) => {
      if (event.detail?.key === key) syncValue(event.detail.value);
    };
    window.addEventListener("storage", onStorage);
    window.addEventListener("collabspace-local-storage-change", onLocalChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("collabspace-local-storage-change", onLocalChange);
    };
  }, [key, initialValue]);

  useEffect(() => {
    try {
      const serialized = JSON.stringify(value);
      localStorage.setItem(key, serialized);
      window.dispatchEvent(new CustomEvent("collabspace-local-storage-change", { detail: { key, value } }));
    } catch (error) {
      console.error("Could not save local data", error);
    }
  }, [key, value]);

  return [value, setValue];
}


export default usePersistentState;
