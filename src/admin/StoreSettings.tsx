import { useCallback, useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { adminApi, API_BASE } from '@/lib/adminApi';
import { PageHeader, Btn, Loading, ErrorBox } from './components';

interface SettingRow { id: string; key: string; value: string | null; type: string }

function imgSrc(url: string | null) {
  if (!url) return '';
  if (url.startsWith('http')) return url;
  return `${API_BASE.replace('/api', '')}${url}`;
}

const SETTING_GROUPS = [
  {
    label: 'Store Identity',
    fields: [
      { key: 'storeName', label: 'Store Name', type: 'text' },
      { key: 'storeTagline', label: 'Tagline', type: 'text' },
      { key: 'storeLogo', label: 'Logo', type: 'image' },
      { key: 'storeFavicon', label: 'Favicon', type: 'image' },
      { key: 'primaryColor', label: 'Primary Color', type: 'color' },
      { key: 'accentColor', label: 'Accent Color', type: 'color' },
    ],
  },
  {
    label: 'Contact Information',
    fields: [
      { key: 'storeEmail', label: 'Email', type: 'text' },
      { key: 'storePhone', label: 'Phone', type: 'text' },
      { key: 'storeAddress', label: 'Address', type: 'text' },
    ],
  },
  {
    label: 'Commerce',
    fields: [
      { key: 'storeCurrency', label: 'Currency Code', type: 'text' },
      { key: 'storeCurrencySymbol', label: 'Currency Symbol', type: 'text' },
      { key: 'freeShippingThreshold', label: 'Free Shipping Threshold', type: 'text' },
      { key: 'loginRequiredForCart', label: 'Require Login to Add to Cart', type: 'toggle' },
    ],
  },
  {
    label: 'Checkout — Shipping & Payment',
    fields: [
      { key: 'shippingStandardRate', label: 'Standard Shipping Rate', type: 'text', def: '12',
        hint: 'Free when the order reaches the Free Shipping Threshold above.' },
      { key: 'shippingStandardNote', label: 'Standard Shipping Note (optional)', type: 'text',
        hint: 'Shown under “Standard” at checkout, e.g. “3–5 business days”.' },
      { key: 'shippingExpressRate', label: 'Express Shipping Rate', type: 'text',
        hint: 'Leave empty or 0 to hide the Express option.' },
      { key: 'shippingExpressNote', label: 'Express Shipping Note (optional)', type: 'text',
        hint: 'e.g. “1–2 business days”.' },
      { key: 'paymentCodEnabled', label: 'Cash on Delivery (COD)', type: 'toggle', def: 'true' },
      { key: 'paymentCodNote', label: 'COD Message', type: 'text', def: 'Pay with cash when your order is delivered.' },
      { key: 'paymentBankEnabled', label: 'Bank Transfer', type: 'toggle', def: 'false',
        hint: 'Only shown at checkout when the bank details below are filled in.' },
      { key: 'paymentBankDetails', label: 'Bank Transfer Details', type: 'textarea',
        hint: 'Bank name, account title, account number / IBAN. Shown to the customer at checkout and after ordering.' },
    ],
  },
  {
    label: 'Policies',
    fields: [
      { key: 'returnPolicy', label: 'Return Policy', type: 'textarea' },
      { key: 'shippingPolicy', label: 'Shipping Policy', type: 'textarea' },
      { key: 'warrantyPolicy', label: 'Warranty Policy', type: 'textarea' },
      { key: 'privacyPolicy', label: 'Privacy Policy', type: 'textarea' },
      { key: 'termsAndConditions', label: 'Terms & Conditions', type: 'textarea' },
    ],
  },
  {
    label: 'Social Links',
    fields: [
      { key: 'socialInstagram', label: 'Instagram URL', type: 'text' },
      { key: 'socialFacebook', label: 'Facebook URL', type: 'text' },
      { key: 'socialLinkedin', label: 'LinkedIn URL', type: 'text' },
      { key: 'socialYoutube', label: 'YouTube URL', type: 'text' },
    ],
  },
];

export default function StoreSettings() {
  const [rows, setRows] = useState<SettingRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState<Record<string, string>>({});
  const [files, setFiles] = useState<Record<string, File>>({});
  const [toast, setToast] = useState<{ msg: string; ok: boolean } | null>(null);
  const showToast = (msg: string, ok: boolean) => { setToast({ msg, ok }); setTimeout(() => setToast(null), 3000); };

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    adminApi.get<SettingRow[]>('/store-settings')
      .then((data) => {
        setRows(data);
        const vals: Record<string, string> = {};
        data.forEach((r) => { vals[r.key] = r.value || ''; });
        // Settings never saved yet show the value the store actually uses.
        for (const f of SETTING_GROUPS.flatMap((g) => g.fields) as { key: string; def?: string }[]) {
          if (vals[f.key] === undefined && f.def !== undefined) vals[f.key] = f.def;
        }
        setValues(vals);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const set = (key: string, val: string) => setValues((v) => ({ ...v, [key]: val }));

  const handleSave = async () => {
    setSaving(true);
    try {
      // Save image fields first (via upload)
      for (const [key, file] of Object.entries(files)) {
        const fd = new FormData();
        fd.append('image', file);
        fd.append('type', 'image');
        await adminApi.upload(`/store-settings/${key}`, fd, 'PUT');
      }

      // Save all text/boolean settings as bulk
      const settings = Object.entries(values)
        .filter(([key]) => !files[key])
        .map(([key, value]) => {
          const def = SETTING_GROUPS.flatMap((g) => g.fields).find((f) => f.key === key);
          const type = def?.type === 'toggle' ? 'boolean' : 'text';
          return { key, value, type };
        });

      if (settings.length) {
        await adminApi.put('/store-settings/bulk', { settings });
      }

      setFiles({});
      showToast('Settings saved', true);
      load();
    } catch (e: any) {
      showToast(e.message, false);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <ErrorBox message={error} onRetry={load} />;

  return (
    <>
      {toast && (
        <div className={`fixed top-4 right-4 z-[200] rounded-lg px-4 py-3 text-sm font-medium shadow-lg ${toast.ok ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>
          {toast.msg}
        </div>
      )}
      <PageHeader title="Store Settings" subtitle="Change your store name, logo, colors, contact info, currency, policies, and social links. Click 'Save All' when done.">
        <Btn onClick={handleSave} disabled={saving}>
          <Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save All'}
        </Btn>
      </PageHeader>

      <div className="max-w-3xl space-y-6">
        {SETTING_GROUPS.map((group) => (
          <div key={group.label} className="rounded-xl border border-gray-200 bg-white p-6">
            <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4">{group.label}</h3>
            <div className="space-y-4">
              {group.fields.map((field) => (
                <div key={field.key}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                  {'hint' in field && field.hint && <p className="-mt-0.5 mb-1.5 text-xs text-gray-500">{field.hint}</p>}
                  {field.type === 'textarea' ? (
                    <textarea
                      value={values[field.key] || ''}
                      onChange={(e) => set(field.key, e.target.value)}
                      rows={3}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  ) : field.type === 'image' ? (
                    <div className="flex items-center gap-4">
                      {(values[field.key] || files[field.key]) && (
                        <img
                          src={files[field.key] ? URL.createObjectURL(files[field.key]) : imgSrc(values[field.key])}
                          alt=""
                          className="h-16 w-16 rounded-lg object-contain border border-gray-200 bg-gray-50"
                        />
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) setFiles((prev) => ({ ...prev, [field.key]: f }));
                        }}
                        className="text-sm text-gray-600 file:mr-3 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-indigo-700"
                      />
                    </div>
                  ) : field.type === 'toggle' ? (
                    <button
                      type="button"
                      onClick={() => set(field.key, values[field.key] === 'true' ? 'false' : 'true')}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                        values[field.key] === 'true' ? 'bg-indigo-600' : 'bg-gray-300'
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 rounded-full bg-white transition-transform ${
                          values[field.key] === 'true' ? 'translate-x-6' : 'translate-x-1'
                        }`}
                      />
                    </button>
                  ) : field.type === 'color' ? (
                    <div className="flex items-center gap-3">
                      <input
                        type="color"
                        value={values[field.key] || '#000000'}
                        onChange={(e) => set(field.key, e.target.value)}
                        className="h-10 w-10 rounded border border-gray-300 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={values[field.key] || ''}
                        onChange={(e) => set(field.key, e.target.value)}
                        className="flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                      />
                    </div>
                  ) : (
                    <input
                      type="text"
                      value={values[field.key] || ''}
                      onChange={(e) => set(field.key, e.target.value)}
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
