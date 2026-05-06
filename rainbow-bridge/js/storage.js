/**
 * 彩虹桥 — 本地存储封装
 * 所有键名集中管理，便于迁移到后端
 */
(function (global) {
  const KEYS = {
    pets: "rb_pets",
    currentPetId: "rb_currentPetId",
    chats: "rb_chats",
    diaries: "rb_diaries",
    fragments: "rb_fragments",
    letters: "rb_letters",
    community: "rb_community",
    milestonesSeen: "rb_milestones_seen",
    images: "rb_images",
  };

  function read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (raw == null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }

  function write(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  const RBStorage = {
    KEYS,

    getPets() {
      return read(KEYS.pets, []);
    },

    savePets(pets) {
      write(KEYS.pets, pets);
    },

    getCurrentPetId() {
      return read(KEYS.currentPetId, null);
    },

    setCurrentPetId(id) {
      if (id == null) localStorage.removeItem(KEYS.currentPetId);
      else write(KEYS.currentPetId, id);
    },

    getChats() {
      return read(KEYS.chats, {});
    },

    saveChats(map) {
      write(KEYS.chats, map);
    },

    getDiaries() {
      return read(KEYS.diaries, {});
    },

    saveDiaries(map) {
      write(KEYS.diaries, map);
    },

    getFragments() {
      return read(KEYS.fragments, {});
    },

    saveFragments(map) {
      write(KEYS.fragments, map);
    },

    getLetters() {
      return read(KEYS.letters, {});
    },

    saveLetters(map) {
      write(KEYS.letters, map);
    },

    getCommunity() {
      return read(KEYS.community, []);
    },

    saveCommunity(posts) {
      write(KEYS.community, posts);
    },

    getMilestonesSeen() {
      return read(KEYS.milestonesSeen, {});
    },

    saveMilestonesSeen(map) {
      write(KEYS.milestonesSeen, map);
    },

    getImages() {
      return read(KEYS.images, {});
    },

    saveImages(map) {
      write(KEYS.images, map);
    },
  };

  global.RBStorage = RBStorage;
})(typeof window !== "undefined" ? window : globalThis);
