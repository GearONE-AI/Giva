import React, { useState } from 'react';
import { AlertTriangle, ExternalLink, HelpCircle, X } from 'lucide-react';
import { API_BASE_URL } from '../../api';
import { useTheme } from '../../theme';
import { Modal } from '../common/Modal';

const STORAGE_KEY = 'giva_ngrok_banner_dismissed';

export const NgrokBanner: React.FC = () => {
  const { colors, mode } = useTheme();
  const isDark = mode === 'dark';

  const isNgrok = /ngrok/i.test(API_BASE_URL);
  const [dismissed, setDismissed] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [showWhyModal, setShowWhyModal] = useState(false);

  if (!isNgrok || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    setDismissed(true);
    try {
      window.localStorage.setItem(STORAGE_KEY, 'true');
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions)
    }
  };

  return (
    <>
      <div
        role="status"
        className={`mx-3 sm:mx-6 md:mx-8 mt-3 rounded-xl border px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3 text-sm relative z-20 ${
          isDark
            ? 'bg-[#1f1910] border-amber-500/40 text-amber-100'
            : 'bg-amber-50 border-amber-200 text-amber-900'
        }`}
      >
        <div className="flex items-start gap-2.5 flex-1 min-w-0">
          <AlertTriangle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              isDark ? 'text-amber-400' : 'text-amber-600'
            }`}
          />
          <p className="leading-snug">
            <strong className="font-semibold">First time here?</strong>{' '}
            If videos or images don&apos;t load, click{' '}
            <strong className="font-semibold">Enable Media</strong>, press{' '}
            <strong className="font-semibold">&ldquo;Visit Site&rdquo;</strong> on the next page, and refresh this tab.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 pl-6 sm:pl-0">
          <button
            type="button"
            onClick={() => setShowWhyModal(true)}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors border cursor-pointer ${
              isDark
                ? 'border-amber-400/40 text-amber-100 hover:bg-amber-500/25'
                : 'border-amber-300 text-amber-900 hover:bg-amber-100'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5" />
            Why?
          </button>
          <a
            href={API_BASE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              isDark
                ? 'bg-amber-500/30 hover:bg-amber-500/40 text-amber-50 border border-amber-400/50'
                : 'bg-amber-600 hover:bg-amber-700 text-white'
            }`}
          >
            Enable Media
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Dismiss first-time setup banner"
            className={`inline-flex items-center justify-center rounded-lg p-1.5 transition-colors cursor-pointer ${
              isDark
                ? 'hover:bg-amber-500/25 text-amber-200'
                : 'hover:bg-amber-200/60 text-amber-800'
            }`}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Modal
        isOpen={showWhyModal}
        onClose={() => setShowWhyModal(false)}
        title="Why do I need to do this?"
        subtitle="One-time check for new devices and browsers"
        maxWidth="lg"
        footer={
          <>
            <button
              type="button"
              onClick={() => setShowWhyModal(false)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors border ${
                isDark
                  ? 'border-white/15 text-neutral-200 hover:bg-white/10'
                  : 'border-slate-300 text-slate-700 hover:bg-slate-100'
              }`}
            >
              Got it
            </button>
            <a
              href={API_BASE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setShowWhyModal(false)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                isDark
                  ? 'bg-amber-500/20 hover:bg-amber-500/30 text-amber-100 border border-amber-400/30'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              Enable Media
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </>
        }
      >
        <div className="space-y-4 text-sm leading-relaxed" style={{ color: colors.textSecondary }}>
          <p>
            To keep this app free of server hosting costs, media is delivered directly from our own
            hardware through a secure relay service. That service shows a quick welcome screen the
            very first time you visit from a new computer or browser.
          </p>
          <p>
            Until you confirm that screen once, your browser blocks videos and images from loading
            here. After that, everything will work normally on this device.
          </p>
          <div
            className="rounded-xl p-3.5 border space-y-2"
            style={{
              borderColor: colors.borderLight,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.03)' : 'rgba(15, 23, 42, 0.02)',
            }}
          >
            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: colors.text }}>
              Quick steps
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-sm">
              <li>
                Click <strong style={{ color: colors.text }}>Enable Media</strong> below.
              </li>
              <li>
                On the page that opens, click <strong style={{ color: colors.text }}>&ldquo;Visit Site&rdquo;</strong>.
              </li>
              <li>Come back to this tab and refresh the page.</li>
            </ol>
          </div>
          <div
            className="rounded-xl overflow-hidden border"
            style={{ borderColor: colors.borderLight }}
          >
            <img
              src="/ngrok-visit-site.png"
              alt="Guide showing where to click the Visit Site button"
              className="w-full h-auto block"
              loading="lazy"
            />
          </div>
          <p className="text-xs">
            You only need to do this once per browser. Once it&apos;s working, feel free to close the
            banner with the <strong>×</strong> button.
          </p>

          <details
            className="rounded-xl border group"
            style={{
              borderColor: colors.borderLight,
              backgroundColor: isDark ? 'rgba(255, 255, 255, 0.02)' : 'rgba(15, 23, 42, 0.015)',
            }}
          >
            <summary
              className="px-3.5 py-2.5 text-xs font-semibold uppercase tracking-wide cursor-pointer select-none"
              style={{ color: colors.text }}
            >
              Technical Details
            </summary>
            <div
              className="px-3.5 pb-3.5 pt-1 text-xs leading-relaxed space-y-2 border-t"
              style={{ borderColor: colors.borderLight, color: colors.textSecondary }}
            >
              <p>
                This app streams generated images and videos from a local backend exposed over HTTPS
                through an <strong style={{ color: colors.text }}>ngrok</strong> tunnel.
              </p>
              <p>
                On ngrok&apos;s free plan, the first browser request to a tunnel domain returns a
                one-time HTML interstitial page instead of the actual response until you click{' '}
                <strong style={{ color: colors.text }}>&ldquo;Visit Site&rdquo;</strong>, which stores
                a confirmation cookie in your browser.
              </p>
              <p>
                API requests can bypass this warning using the{' '}
                <code className="font-mono text-[11px] px-1 py-0.5 rounded bg-white/10">
                  ngrok-skip-browser-warning
                </code>{' '}
                header, but native <code className="font-mono text-[11px]">&lt;img&gt;</code> and{' '}
                <code className="font-mono text-[11px]">&lt;video&gt;</code> tags cannot attach
                custom HTTP headers—so the browser needs that one-time cookie before media can load.
              </p>
            </div>
          </details>
        </div>
      </Modal>
    </>
  );
};
