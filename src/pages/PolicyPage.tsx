import { useStoreSettings } from '@/contexts/StoreSettingsContext';
import { FileText } from 'lucide-react';

const POLICY_CONFIG = {
  shipping: {
    title: 'Shipping Policy',
    settingKey: 'shippingPolicy' as const,
    emptyMessage: 'Our shipping policy is being updated. Please contact us for shipping information.',
  },
  return: {
    title: 'Return Policy',
    settingKey: 'returnPolicy' as const,
    emptyMessage: 'Our return policy is being updated. Please contact us for return information.',
  },
  warranty: {
    title: 'Warranty Policy',
    settingKey: 'warrantyPolicy' as const,
    emptyMessage: 'Our warranty policy is being updated. Please contact us for warranty information.',
  },
  privacy: {
    title: 'Privacy Policy',
    settingKey: 'privacyPolicy' as const,
    emptyMessage: 'Our privacy policy is being updated. Please contact us for privacy information.',
  },
  terms: {
    title: 'Terms & Conditions',
    settingKey: 'termsAndConditions' as const,
    emptyMessage: 'Our terms and conditions are being updated. Please contact us for more information.',
  },
};

export default function PolicyPage({ type }: { type: 'shipping' | 'return' | 'warranty' | 'privacy' | 'terms' }) {
  const { settings, loading } = useStoreSettings();
  const config = POLICY_CONFIG[type];
  const content = settings[config.settingKey] as string;

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <section className="bg-bg py-16 lg:py-24">
      <div className="container-editorial max-w-3xl">
        <div className="flex items-center gap-3 mb-8">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-accent/10">
            <FileText className="h-5 w-5 text-accent" />
          </span>
          <h1 className="font-display text-3xl font-medium text-ink lg:text-4xl">
            {config.title}
          </h1>
        </div>

        <div className="card-surface p-8 sm:p-10">
          {content ? (
            <div className="prose prose-sm max-w-none text-muted leading-relaxed whitespace-pre-wrap">
              {content}
            </div>
          ) : (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-subtle" />
              <p className="mt-4 text-muted">{config.emptyMessage}</p>
            </div>
          )}
        </div>

        <p className="mt-6 text-center text-xs text-subtle">
          Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          {' · '}
          Questions? <a href="/contact" className="text-accent hover:underline">Contact us</a>
        </p>
      </div>
    </section>
  );
}
