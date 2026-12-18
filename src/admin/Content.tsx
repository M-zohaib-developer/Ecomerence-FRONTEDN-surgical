import { useCallback, useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, FileText, Globe, Image as ImageIcon, Pencil, Plus, Save, Trash2, Upload, X } from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { PageHeader, Btn, Loading, ErrorBox, Empty, ConfirmDialog } from './components';

interface ContentRow {
  id: string; page: string; section: string; key: string;
  value: string | null; type: 'text' | 'image' | 'list'; sortOrder: number;
}

function imgSrc(url: string | null) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

/* ── Friendly labels ── */

const PAGE_LABELS: Record<string, string> = {
  home: 'Homepage',
  global: 'Global (Header, Footer, Nav)',
  about: 'About Us',
  craftsmanship: 'Our Craftsmanship',
  shop: 'Shop Page',
  faq: 'FAQ',
  contact: 'Contact Page',
  collections: 'Collections',
};

const PAGE_ICONS: Record<string, string> = {
  home: '🏠', global: '🌐', about: 'ℹ️', craftsmanship: '🔧',
  shop: '🛍️', faq: '❓', contact: '📧', collections: '📦',
};

const SECTION_LABELS: Record<string, string> = {
  hero: 'Hero Banner',
  announcement: 'Announcement Bar',
  topbar: 'Top Bar',
  footer: 'Footer',
  megaMenu: 'Navigation Menu',
  mobileNav: 'Mobile Navigation',
  socials: 'Social Media Links',
  craftStory: 'Our Story Section',
  bestsellers: 'Bestsellers Section',
  categories: 'Categories Section',
  featured: 'Featured Products',
  newArrivals: 'New Arrivals Section',
  newsletter: 'Newsletter Section',
  process: 'Our Process Steps',
  promises: 'Our Promises',
  statsBand: 'Statistics Banner',
  testimonials: 'Testimonials Header',
  collections_hero: 'Collections Page Header',
  testimonial_1: 'Testimonial #1',
  testimonial_2: 'Testimonial #2',
  testimonial_3: 'Testimonial #3',
  trustedBy: 'Trusted By / Partners',
  gallery_1: 'Gallery Image #1',
  gallery_2: 'Gallery Image #2',
  gallery_3: 'Gallery Image #3',
  gallery_4: 'Gallery Image #4',
  info: 'Contact Information',
  quote: 'Quote',
  stats: 'Statistics',
  pillar_1: 'Pillar #1',
  pillar_2: 'Pillar #2',
  pillar_3: 'Pillar #3',
  workshop: 'Workshop Info',
  step_01: 'Step 1', step_02: 'Step 2', step_03: 'Step 3',
  step_04: 'Step 4', step_05: 'Step 5', step_06: 'Step 6',
  faq_1: 'Question #1', faq_2: 'Question #2', faq_3: 'Question #3',
  faq_4: 'Question #4', faq_5: 'Question #5', faq_6: 'Question #6',
};

const KEY_LABELS: Record<string, string> = {
  eyebrow: 'Eyebrow Text',
  title: 'Title',
  subtitle: 'Subtitle',
  text: 'Description',
  body: 'Body Text',
  image: 'Image',
  imageAlt: 'Image Alt Text',
  cta: 'Button Text',
  cta1: 'Primary Button',
  cta2: 'Secondary Button',
  line1: 'Headline Line 1',
  line2: 'Headline Line 2',
  badgeTitle: 'Badge Title',
  badgeSub: 'Badge Subtitle',
  stat1_number: 'Stat 1 Number',
  stat1_label: 'Stat 1 Label',
  stat2_number: 'Stat 2 Number',
  stat2_label: 'Stat 2 Label',
  stat3_number: 'Stat 3 Number',
  stat3_label: 'Stat 3 Label',
  name: 'Name',
  quote: 'Quote Text',
  location: 'Location',
  author: 'Author',
  phone: 'Phone Number',
  email: 'Email Address',
  address: 'Address',
  copy: 'Copyright Text',
  tagline: 'Tagline',
  newsletterText: 'Newsletter Description',
  shippingShort: 'Shipping Info Text',
  floatImage: 'Floating Image',
  alt: 'Alt Text',
  mapImage: 'Map Image',
  number: 'Step Number',
  question: 'Question',
  answer: 'Answer',
  footerText: 'Footer Text',
  footerAccent: 'Footer Accent Text',
  featuredTitle: 'Featured Title',
  featuredSubtitle: 'Featured Subtitle',
  featuredEyebrow: 'Featured Eyebrow',
  featuredImage: 'Featured Image',
  featuredAlt: 'Featured Alt Text',
  videoSrc: 'Background Video URL (optional)',
  mapLabel: 'Map Label',
  role: 'Role / Designation',
  cert_1: 'Certification #1', cert_2: 'Certification #2', cert_3: 'Certification #3', cert_4: 'Certification #4',
};

function friendlyKey(key: string): string {
  if (KEY_LABELS[key]) return KEY_LABELS[key];
  // Handle patterns like stat_1_number, promise1_title, logo_3, name_2
  const m = key.match(/^(.+?)(\d+)_(.+)$/);
  if (m) {
    const prefix = m[1].replace(/_$/, '');
    const num = m[2];
    const suffix = m[3];
    const friendlySuffix = KEY_LABELS[suffix] || suffix.charAt(0).toUpperCase() + suffix.slice(1);
    return `${prefix.charAt(0).toUpperCase() + prefix.slice(1)} ${num} — ${friendlySuffix}`;
  }
  const m2 = key.match(/^(.+?)_(\d+)$/);
  if (m2) return `${m2[1].charAt(0).toUpperCase() + m2[1].slice(1)} #${m2[2]}`;
  return key.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());
}

/* ── Fields the site does not display ──
   Kept (never deleted) but labelled "Not shown on site" so admins don't edit
   them expecting a change. Keys: "page.section" (section may be a regex).
   `keys` limits the label to some fields; without it the whole section is unused.
   Keep in step with the components that read useContent(). */
const NOT_SHOWN: { page: string; section: RegExp; keys?: string[]; reason: string }[] = [
  { page: 'home',   section: /^process$/,       reason: 'The “Our Process” block is not on the homepage.' },
  { page: 'home',   section: /^statsBand$/,     reason: 'The “Statistics Banner” block is not on the homepage.' },
  { page: 'home',   section: /^gallery_\d+$/,   reason: 'The “Lifestyle Gallery” block is not on the homepage.' },
  { page: 'home',   section: /^craftStory$/,    keys: ['floatImage'], reason: 'Our Quality shows one image only (the Image field).' },
  { page: 'home',   section: /^bestsellers$/,   keys: ['title'], reason: 'The carousel title is edited in Homepage Layout (section title).' },
  { page: 'home',   section: /^(featured|newArrivals)$/, reason: 'Only used if this product section becomes the homepage carousel (Homepage Layout shows only the first product section).' },
  { page: 'global', section: /^footer$/,        keys: ['address', 'email', 'phone'], reason: 'The footer uses Store Settings → contact details.' },
  { page: 'global', section: /^topbar$/,        keys: ['phone'], reason: 'The top bar uses Store Settings → phone.' },
  { page: 'global', section: /^socials$/,       reason: 'Social links come from Store Settings; these are used only if a Store Settings link is left empty.' },
];

function notShown(page: string, section: string, key?: string): string {
  const rule = NOT_SHOWN.find((r) => r.page === page && r.section.test(section) && (key ? !r.keys || r.keys.includes(key) : !r.keys));
  return rule?.reason ?? '';
}

function NotShownBadge({ reason }: { reason: string }) {
  return (
    <span title={reason} className="inline-flex items-center rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-medium text-amber-700 ring-1 ring-amber-200">
      Not shown on site
    </span>
  );
}

const PAGES_ORDER = ['home', 'global', 'about', 'craftsmanship', 'shop', 'faq', 'contact', 'collections'];

/* Canonical section order per page — mirrors the public site's visual order
   so admins edit sections top-to-bottom the same way they appear on the page. */
const SECTION_ORDER: Record<string, string[]> = {
  home: [
    'hero',
    'trustedBy',
    'categories',
    'bestsellers',
    'craftStory',
    'statsBand',
    'featured',
    'process',
    'newArrivals',
    'testimonials',
    'testimonial_1', 'testimonial_2', 'testimonial_3',
    'gallery_1', 'gallery_2', 'gallery_3', 'gallery_4',
    'promises',
    'newsletter',
  ],
  global: [
    'topbar',
    'announcement',
    'megaMenu',
    'mobileNav',
    'footer',
    'socials',
  ],
  about: [
    'hero',
    'pillar_1', 'pillar_2', 'pillar_3',
    'stats',
    'quote',
  ],
  craftsmanship: [
    'hero',
    'step_01', 'step_02', 'step_03', 'step_04', 'step_05', 'step_06',
    'workshop',
  ],
  shop: ['hero', 'collections_hero'],
  contact: ['hero', 'info'],
  faq: ['hero', 'faq_1', 'faq_2', 'faq_3', 'faq_4', 'faq_5', 'faq_6'],
};

function sectionRank(page: string, section: string): number {
  const order = SECTION_ORDER[page];
  if (!order) return 999;
  const i = order.indexOf(section);
  return i === -1 ? 999 : i;
}

export default function Content() {
  const [items, setItems] = useState<ContentRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [pageFilter, setPageFilter] = useState('');
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<ContentRow | null>(null);
  const [saving, setSaving] = useState(false);
  const [editingFields, setEditingFields] = useState<Record<string, string>>({});
  const [savingIds, setSavingIds] = useState<Set<string>>(new Set());
  const [collapsedSections, setCollapsedSections] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok: boolean) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    const qs = pageFilter ? `?page=${pageFilter}` : '';
    adminApi.get<ContentRow[]>(`/content${qs}`)
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [pageFilter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      await adminApi.del(`/content/${deleting.id}`);
      showToast('Deleted successfully', true);
      setDeleting(null);
      load();
    } catch (e: any) {
      showToast(e.message, false);
      setDeleting(null);
    }
  };

  const startEdit = (entry: ContentRow) => {
    setEditingFields(prev => ({ ...prev, [entry.id]: entry.value ?? '' }));
  };

  const cancelEdit = (id: string) => {
    setEditingFields(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const saveField = async (entry: ContentRow) => {
    const newValue = editingFields[entry.id];
    if (newValue === undefined) return;
    setSavingIds(prev => new Set(prev).add(entry.id));
    try {
      const fd = new FormData();
      fd.append('value', newValue);
      fd.append('type', entry.type);
      fd.append('sortOrder', String(entry.sortOrder));
      await adminApi.upload(`/content/${entry.id}`, fd, 'PUT');
      cancelEdit(entry.id);
      showToast('Saved', true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSavingIds(prev => { const n = new Set(prev); n.delete(entry.id); return n; });
    }
  };

  const handleImageReplace = async (entry: ContentRow, file: File) => {
    setSavingIds(prev => new Set(prev).add(entry.id));
    try {
      const fd = new FormData();
      fd.append('image', file);
      fd.append('type', 'image');
      fd.append('sortOrder', String(entry.sortOrder));
      await adminApi.upload(`/content/${entry.id}`, fd, 'PUT');
      showToast('Image updated', true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSavingIds(prev => { const n = new Set(prev); n.delete(entry.id); return n; });
    }
  };

  const handleCreate = async (fd: FormData) => {
    setSaving(true);
    try {
      await adminApi.upload('/content', fd, 'POST');
      setCreating(false);
      showToast('Content created', true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSaving(false);
    }
  };

  const toggleSection = (sectionId: string) => {
    setCollapsedSections(prev => {
      const n = new Set(prev);
      if (n.has(sectionId)) n.delete(sectionId); else n.add(sectionId);
      return n;
    });
  };

  if (creating) {
    const existingKeys = new Set(items.map((i) => `${i.page}::${i.section}::${i.key}`));
    return <ContentForm saving={saving} existingKeys={existingKeys} onSave={handleCreate} onCancel={() => setCreating(false)} />;
  }

  // Group items by page → section
  const grouped = items.reduce<Record<string, Record<string, ContentRow[]>>>((acc, item) => {
    if (!acc[item.page]) acc[item.page] = {};
    if (!acc[item.page][item.section]) acc[item.page][item.section] = [];
    acc[item.page][item.section].push(item);
    return acc;
  }, {});

  const sortedPages = Object.keys(grouped).sort((a, b) => {
    const ia = PAGES_ORDER.indexOf(a);
    const ib = PAGES_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <>
      <PageHeader title="Website Content">
        <Btn onClick={() => setCreating(true)}><Plus className="h-4 w-4" /> Add Content</Btn>
      </PageHeader>

      <p className="mb-4 text-sm text-gray-500">
        Edit the text, images, and content shown on your website pages. Click any text to edit it.
      </p>

      {/* Page filter tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        <button
          onClick={() => setPageFilter('')}
          className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
            !pageFilter ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          All Pages
        </button>
        {PAGES_ORDER.map((p) => (
          <button
            key={p}
            onClick={() => setPageFilter(p)}
            className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
              pageFilter === p ? 'bg-indigo-600 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {PAGE_ICONS[p] || '📄'} {PAGE_LABELS[p] || p}
          </button>
        ))}
      </div>

      {/* Toast */}
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}

      {error ? <ErrorBox message={error} onRetry={load} /> : loading ? <Loading /> : items.length === 0 ? <Empty message="No content found" /> : (
        <div className="space-y-6">
          {sortedPages.map((page) => {
            const sections = grouped[page];
            return (
              <div key={page} className="rounded-xl border border-gray-200 bg-white overflow-hidden">
                {/* Page header */}
                <div className="bg-gradient-to-r from-indigo-50 to-white border-b border-gray-200 px-5 py-4 flex items-center gap-3">
                  <span className="text-xl">{PAGE_ICONS[page] || '📄'}</span>
                  <div>
                    <h2 className="text-base font-semibold text-gray-900">{PAGE_LABELS[page] || page}</h2>
                    <p className="text-xs text-gray-500">{Object.values(sections).flat().length} editable fields</p>
                  </div>
                </div>

                {/* Sections */}
                {Object.entries(sections)
                  .sort(([sa], [sb]) => sectionRank(page, sa) - sectionRank(page, sb))
                  .map(([section, entries]) => {
                    const sectionId = `${page}__${section}`;
                    const isCollapsed = collapsedSections.has(sectionId);
                    const sectionUnused = notShown(page, section);
                    const sectionLabel = SECTION_LABELS[section] || section.replace(/([A-Z])/g, ' $1').replace(/_/g, ' ').replace(/^\w/, c => c.toUpperCase());

                    return (
                      <div key={section} className="border-b border-gray-100 last:border-0">
                        {/* Section header — collapsible */}
                        <button
                          onClick={() => toggleSection(sectionId)}
                          className="w-full flex items-center gap-2 px-5 py-3 bg-gray-50/70 hover:bg-gray-100/70 transition-colors text-left"
                        >
                          {isCollapsed
                            ? <ChevronRight className="h-4 w-4 text-gray-400" />
                            : <ChevronDown className="h-4 w-4 text-gray-400" />
                          }
                          <span className="text-sm font-medium text-gray-700">{sectionLabel}</span>
                          {sectionUnused && <NotShownBadge reason={sectionUnused} />}
                          {sectionUnused && <span className="hidden md:inline text-[11px] text-amber-700/80 truncate">{sectionUnused}</span>}
                          <span className="text-xs text-gray-400 ml-auto shrink-0">{entries.length} fields</span>
                        </button>

                        {/* Fields */}
                        {!isCollapsed && (
                          <div className="divide-y divide-gray-50">
                            {entries.sort((a, b) => a.sortOrder - b.sortOrder).map((entry) => {
                              const isEditing = entry.id in editingFields;
                              const isSaving = savingIds.has(entry.id);
                              const fieldUnused = sectionUnused ? '' : notShown(page, section, entry.key);

                              return (
                                <div key={entry.id} className="px-5 py-3 hover:bg-blue-50/30 transition-colors">
                                  <div className="flex items-start gap-4">
                                    {/* Label */}
                                    <div className="w-40 shrink-0 pt-1">
                                      <label className="text-sm font-medium text-gray-600">
                                        {friendlyKey(entry.key)}
                                      </label>
                                      <span className="ml-2 inline-flex items-center">
                                        {entry.type === 'image'
                                          ? <ImageIcon className="h-3 w-3 text-purple-400" />
                                          : <FileText className="h-3 w-3 text-gray-300" />
                                        }
                                      </span>
                                      {fieldUnused && (
                                        <div className="mt-1">
                                          <NotShownBadge reason={fieldUnused} />
                                          <p className="mt-1 text-[11px] leading-snug text-amber-700/80">{fieldUnused}</p>
                                        </div>
                                      )}
                                    </div>

                                    {/* Value */}
                                    <div className="flex-1 min-w-0">
                                      {entry.type === 'image' ? (
                                        <ImageField entry={entry} isSaving={isSaving} onReplace={handleImageReplace} />
                                      ) : isEditing ? (
                                        <div className="flex gap-2">
                                          <textarea
                                            autoFocus
                                            value={editingFields[entry.id]}
                                            onChange={(e) => setEditingFields(prev => ({ ...prev, [entry.id]: e.target.value }))}
                                            rows={editingFields[entry.id].length > 80 ? 4 : 2}
                                            className="flex-1 rounded-lg border border-indigo-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                                            onKeyDown={(e) => {
                                              if (e.key === 'Escape') cancelEdit(entry.id);
                                              if (e.key === 'Enter' && !e.shiftKey && entry.type === 'text') {
                                                e.preventDefault();
                                                saveField(entry);
                                              }
                                            }}
                                          />
                                          <div className="flex flex-col gap-1 shrink-0">
                                            <button
                                              onClick={() => saveField(entry)}
                                              disabled={isSaving}
                                              className="grid h-8 w-8 place-items-center rounded-lg bg-green-600 text-white hover:bg-green-700 disabled:opacity-50"
                                              title="Save"
                                            >
                                              {isSaving
                                                ? <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                                                : <Check className="h-4 w-4" />
                                              }
                                            </button>
                                            <button
                                              onClick={() => cancelEdit(entry.id)}
                                              className="grid h-8 w-8 place-items-center rounded-lg bg-gray-100 text-gray-500 hover:bg-gray-200"
                                              title="Cancel"
                                            >
                                              <X className="h-4 w-4" />
                                            </button>
                                          </div>
                                        </div>
                                      ) : (
                                        <p
                                          className="text-sm text-gray-800 cursor-pointer rounded-lg px-2 py-1.5 -mx-2 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
                                          onClick={() => startEdit(entry)}
                                          title="Click to edit"
                                        >
                                          {entry.value || <span className="text-gray-400 italic">Click to add text…</span>}
                                        </p>
                                      )}
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-1 shrink-0 pt-1">
                                      {entry.type !== 'image' && !isEditing && (
                                        <button
                                          onClick={() => startEdit(entry)}
                                          className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 hover:bg-indigo-50 hover:text-indigo-600 transition-colors"
                                          title="Edit"
                                        >
                                          <Pencil className="h-3.5 w-3.5" />
                                        </button>
                                      )}
                                      <button
                                        onClick={() => setDeleting(entry)}
                                        className="grid h-7 w-7 place-items-center rounded-lg text-gray-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                                        title="Delete"
                                      >
                                        <Trash2 className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={!!deleting}
        title="Delete Content"
        message={`Are you sure you want to delete this content? This will remove "${friendlyKey(deleting?.key || '')}" from ${PAGE_LABELS[deleting?.page || ''] || deleting?.page}.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleting(null)}
      />
    </>
  );
}

/* ── Image field with inline replace ── */
function ImageField({ entry, isSaving, onReplace }: { entry: ContentRow; isSaving: boolean; onReplace: (entry: ContentRow, file: File) => void }) {
  const ref = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);

  const handleFile = (f: File | null) => {
    setFile(f);
    setPreview(f ? URL.createObjectURL(f) : null);
  };

  const reset = () => {
    setFile(null);
    setPreview(null);
  };

  return (
    <div className="flex items-center gap-3 flex-wrap">
      {(preview || entry.value) && (
        <img
          src={preview || imgSrc(entry.value)}
          alt=""
          className="h-16 w-24 rounded-lg object-cover border border-gray-200 bg-gray-50"
        />
      )}
      {!entry.value && !preview && (
        <div className="h-16 w-24 rounded-lg border-2 border-dashed border-gray-200 grid place-items-center">
          <ImageIcon className="h-5 w-5 text-gray-300" />
        </div>
      )}

      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => handleFile(e.target.files?.[0] || null)} />

      {!file ? (
        <button
          onClick={() => ref.current?.click()}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 hover:text-indigo-700 rounded-lg border border-indigo-200 px-3 py-1.5 hover:bg-indigo-50 transition-colors"
        >
          <Upload className="h-3 w-3" /> {entry.value ? 'Replace Image' : 'Upload Image'}
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <button
            onClick={() => { onReplace(entry, file); reset(); }}
            disabled={isSaving}
            className="inline-flex items-center gap-1.5 text-xs font-medium rounded-lg bg-green-600 px-3 py-1.5 text-white hover:bg-green-700 disabled:opacity-50"
          >
            {isSaving ? 'Uploading…' : 'Save Image'}
          </button>
          <button onClick={reset} className="text-xs text-gray-500 hover:text-gray-700">Cancel</button>
        </div>
      )}
    </div>
  );
}

/* ── Create form ── */
const PAGES = ['home', 'global', 'about', 'craftsmanship', 'shop', 'faq', 'contact', 'collections'];

function ContentForm({ saving, existingKeys, onSave, onCancel }: {
  saving: boolean; existingKeys: Set<string>; onSave: (fd: FormData) => void; onCancel: () => void;
}) {
  const [page, setPage] = useState('');
  const [section, setSection] = useState('');
  const [customSection, setCustomSection] = useState('');
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');
  const [type, setType] = useState('text');
  const [sortOrder, setSortOrder] = useState('0');
  const [file, setFile] = useState<File | null>(null);

  const finalSection = section === '__custom__' ? customSection.trim() : section;
  const duplicate = !!(page && finalSection && key && existingKeys.has(`${page}::${finalSection}::${key}`));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!finalSection) return;
    if (duplicate) return;
    const fd = new FormData();
    fd.append('page', page);
    fd.append('section', finalSection);
    fd.append('key', key);
    fd.append('type', type);
    fd.append('sortOrder', sortOrder);
    if (type === 'image' && file) {
      fd.append('image', file);
    } else {
      fd.append('value', value);
    }
    onSave(fd);
  };

  return (
    <div>
      <PageHeader title="Add New Content">
        <Btn variant="ghost" onClick={onCancel}>← Back to Content</Btn>
      </PageHeader>

      <form onSubmit={handleSubmit} className="max-w-lg space-y-5 rounded-xl border border-gray-200 bg-white p-6">
        <p className="text-sm text-gray-500">Add a new text or image entry to a page section.</p>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Page</label>
          <select value={page} onChange={(e) => setPage(e.target.value)} required className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            <option value="">Select a page…</option>
            {PAGES.map((p) => <option key={p} value={p}>{PAGE_LABELS[p] || p}</option>)}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            required
            disabled={!page}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none disabled:bg-gray-50 disabled:text-gray-400"
          >
            <option value="">{page ? 'Select a section…' : 'Pick a page first'}</option>
            {(SECTION_ORDER[page] || []).map((s) => (
              <option key={s} value={s}>{SECTION_LABELS[s] || s} ({s})</option>
            ))}
            <option value="__custom__">+ Custom section key…</option>
          </select>
          {section === '__custom__' && (
            <input
              autoFocus
              value={customSection}
              onChange={(e) => setCustomSection(e.target.value.replace(/\s+/g, ''))}
              required
              placeholder="raw section key, e.g. craftStory (no spaces)"
              className="mt-2 w-full rounded-lg border border-indigo-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
            />
          )}
          <p className="mt-1 text-xs text-gray-400">Use a known section — custom keys must be camelCase with no spaces.</p>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Field Name</label>
          <input value={key} onChange={(e) => setKey(e.target.value)} required placeholder="e.g. title, subtitle, image" className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
          <select value={type} onChange={(e) => setType(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none">
            <option value="text">Text</option>
            <option value="image">Image</option>
            <option value="list">List (one item per line)</option>
          </select>
        </div>

        {type === 'image' ? (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Image</label>
            <input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] || null)} className="block text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-700" />
            <p className="mt-2 text-xs text-gray-400">Or paste a URL:</p>
            <input value={value} onChange={(e) => setValue(e.target.value)} placeholder="https://…" className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          </div>
        ) : (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Content</label>
            <textarea value={value} onChange={(e) => setValue(e.target.value)} rows={type === 'list' ? 6 : 4} placeholder={type === 'list' ? 'One item per line' : 'Enter your text here…'} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          </div>
        )}

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Sort Order</label>
          <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none" />
          <p className="mt-1 text-xs text-gray-400">Lower numbers appear first</p>
        </div>

        {duplicate && (
          <div className="rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <strong>This field already exists.</strong> Go to <span className="font-mono">{page} → {finalSection} → {key}</span> on the Content page and edit it in place (click the text or "Replace Image") — don't create a duplicate.
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <Btn type="submit" disabled={saving || duplicate}><Save className="h-4 w-4" /> {saving ? 'Creating…' : 'Create'}</Btn>
          <Btn variant="secondary" onClick={onCancel}>Cancel</Btn>
        </div>
      </form>
    </div>
  );
}
