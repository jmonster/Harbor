import { create } from 'zustand';
import {
  applyTextChange,
  type MentionRange,
} from '@/src/features/composer/utils/applyTextChange';

/**
 * `processing` — being resized/uploaded; `ready` — blobs are on the server;
 * `error` — processing failed (post will retry from scratch).
 */
export type AttachmentStatus = 'processing' | 'ready' | 'error';

export type ComposerAttachment = {
  id: string;
  uri: string;
  width: number;
  height: number;
  status: AttachmentStatus;
};

type ComposerState = {
  text: string;
  attachments: ComposerAttachment[];
  submitting: boolean;
  error: string | null;
  // Where `text` holds inserted mentions, kept in sync by `setText`
  mentionRanges: MentionRange[];
  /** A video or audio file to publish peer to peer with the post. */
  media: ComposerMedia | null;
};

/** A picked media file: a File on the web, a file URI on iOS and Android. */
export type ComposerMedia = {
  file?: File;
  uri?: string;
  name: string;
  mimeType: string;
  width?: number;
  height?: number;
  durationMs?: number;
};

type ComposerActions = {
  setText: (text: string) => { text: string; caret: number };
  addAttachments: (additions: ComposerAttachment[]) => void;
  setAttachmentStatus: (id: string, status: AttachmentStatus) => void;
  removeAttachment: (id: string) => void;
  setSubmitting: (value: boolean) => void;
  setError: (error: string | null) => void;
  addMentionRange: (mentionRange: MentionRange) => void;
  setMedia: (media: ComposerMedia | null) => void;
  /** Clear text, attachments, and error. Keeps no draft. */
  reset: () => void;
};

const initialState: ComposerState = {
  text: '',
  attachments: [],
  submitting: false,
  error: null,
  mentionRanges: [],
  media: null,
};

export const useComposerStore = create<ComposerState & ComposerActions>(
  (set, get) => ({
    ...initialState,
    setText: (nextText) => {
      const { text, mentionRanges, caret } = applyTextChange(
        get().text,
        nextText,
        get().mentionRanges,
      );
      set({ text, mentionRanges });
      return { text, caret };
    },
    addAttachments: (additions) =>
      set((s) => ({ attachments: [...s.attachments, ...additions] })),
    setAttachmentStatus: (id, status) =>
      set((s) => ({
        attachments: s.attachments.map((a) =>
          a.id === id ? { ...a, status } : a,
        ),
      })),
    removeAttachment: (id) =>
      set((s) => ({
        attachments: s.attachments.filter((a) => a.id !== id),
      })),
    setSubmitting: (submitting) => set({ submitting }),
    setError: (error) => set({ error }),
    addMentionRange: (mentionRange) =>
      set((s) => ({ mentionRanges: [...s.mentionRanges, mentionRange] })),
    setMedia: (media) => set({ media }),
    reset: () => set(initialState),
  }),
);
