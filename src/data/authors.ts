/**
 * People who write and review DevQnA answers. The author page lives at /author/<slug>.
 *
 * TODO(content) entries below are placeholders: an empty string renders nothing on the site, so fill
 * them in when ready. Use only true, checkable facts; they become Person structured data.
 */
export type Author = {
  slug: string;
  name: string;
  role: string;
  /** 2-4 sentence bio, plain text. TODO(content) */
  bio: string;
  /** Short paragraphs on your experience (companies, years, what you build). TODO(content) */
  experience: string[];
  /** Square photo in /public, e.g. "/authors/rajat-sharma.jpg". Empty shows initials. TODO(content) */
  avatar: string;
  /** Public profiles that identify the same person (Person `sameAs`). */
  sameAs: { label: string; url: string }[];
};

export const AUTHORS: Author[] = [
  {
    slug: "rajat-sharma",
    name: "Rajat Sharma",
    role: "Senior Frontend Developer",
    bio: "", // TODO(content)
    experience: [], // TODO(content)
    avatar: "", // TODO(content), e.g. "/authors/rajat-sharma.jpg"
    sameAs: [
      { label: "LinkedIn", url: "https://www.linkedin.com/in/rajat-sharma-93175b199/" },
      { label: "GitHub", url: "https://github.com/rajat-sha7" },
    ],
  },
];

/** Writes every answer unless a question says otherwise. */
export const DEFAULT_AUTHOR = "rajat-sharma";

export const authorPath = (slug: string) => `/author/${slug}`;
export const authorBySlug = (slug: string) => AUTHORS.find((a) => a.slug === slug);
