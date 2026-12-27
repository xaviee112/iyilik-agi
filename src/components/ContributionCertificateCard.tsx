import { useMemo, useState } from 'react';
import { Award, Check, Download, Share2 } from 'lucide-react';
import { Logo } from './Logo';

interface ContributionCertificateCardProps {
  donorName: string;
  donationTitle: string;
  trackingCode: string;
  dateLabel?: string;
}

const LOGO_URL = '/assets/aistudio/IMG_5304_2ee29567.jpeg';

function formatShortTurkishDate(date: Date = new Date()): string {
  return date.toLocaleDateString('tr-TR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

export function ContributionCertificateCard({
  donorName,
  donationTitle,
  trackingCode,
  dateLabel,
}: ContributionCertificateCardProps) {
  const [isAnonymous, setIsAnonymous] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);

  const formattedDate = useMemo(() => dateLabel || formatShortTurkishDate(), [dateLabel]);
  const displayName = isAnonymous || !donorName.trim() ? 'Anonim Bağışçı' : donorName.trim();

  const shareText = `İyilik Ağı - Sağlıkta Dayanışma Platformu üzerinden "${donationTitle}" ile bir hastamızın hayatına umut oldum. Sağlık, paylaştıkça çoğalır. Siz de destek olmak isterseniz: https://iyilik-agi-sigma.vercel.app`;

  const handleCopyShareText = () => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(shareText).catch(() => {});
    }
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2200);
  };

  const handleDownloadPng = async () => {
    if (downloading) return;
    setDownloading(true);

    try {
      const width = 1200;
      const height = 800;
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Background
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, width, height);

      // Top dark navy header band
      ctx.fillStyle = '#0F172A';
      ctx.fillRect(0, 0, width, 168);

      // Brand blue accent bar under header
      ctx.fillStyle = '#0052CC';
      ctx.fillRect(0, 168, width, 8);

      // Outer subtle border frame
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 3;
      ctx.strokeRect(24, 24, width - 48, height - 48);

      // Inner accent border in body
      ctx.strokeStyle = 'rgba(0, 82, 204, 0.22)';
      ctx.lineWidth = 2;
      drawRoundedRect(ctx, 48, 208, width - 96, height - 256, 20);
      ctx.stroke();

      // Logo inside header
      const logoImg = await loadImage(LOGO_URL);
      if (logoImg) {
        const targetH = 74;
        const ratio = logoImg.naturalWidth > 0 ? logoImg.naturalWidth / logoImg.naturalHeight : 2.8;
        const targetW = Math.min(220, targetH * ratio);
        ctx.save();
        drawRoundedRect(ctx, 64, 46, targetW + 16, targetH + 10, 12);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.clip();
        ctx.drawImage(logoImg, 72, 51, targetW, targetH);
        ctx.restore();
      } else {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '700 32px "Plus Jakarta Sans", system-ui, sans-serif';
        ctx.fillText('İYİLİK AĞI', 64, 96);
      }

      // Header right text
      ctx.textAlign = 'right';
      ctx.fillStyle = '#93C5FD';
      ctx.font = '600 18px "DM Sans", system-ui, sans-serif';
      ctx.fillText('SAĞLIKTA DAYANIŞMA PLATFORMU', width - 64, 78);
      ctx.fillStyle = '#FFFFFF';
      ctx.font = '700 26px "Plus Jakarta Sans", system-ui, sans-serif';
      ctx.fillText('DİJİTAL KATKI SERTİFİKASI', width - 64, 116);

      // Center certificate content
      ctx.textAlign = 'center';
      ctx.fillStyle = '#0052CC';
      ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
      ctx.fillText('TEŞEKKÜR BELGESİ', width / 2, 272);

      ctx.fillStyle = '#475569';
      ctx.font = '500 22px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Sağlıkta dayanışma ve şeffaf iyilik hareketimize kıymetli katkılarından dolayı', width / 2, 322);

      // Donor name
      ctx.fillStyle = '#0F172A';
      ctx.font = '800 48px "Plus Jakarta Sans", system-ui, sans-serif';
      const safeName = displayName.length > 34 ? `${displayName.slice(0, 33)}…` : displayName;
      ctx.fillText(safeName, width / 2, 396);

      // Divider line under donor name
      ctx.strokeStyle = '#0052CC';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 140, 422);
      ctx.lineTo(width / 2 + 140, 422);
      ctx.stroke();

      // Contribution pill box
      drawRoundedRect(ctx, width / 2 - 390, 452, 780, 74, 14);
      ctx.fillStyle = '#F8FAFC';
      ctx.fill();
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#0F172A';
      ctx.font = '600 22px "DM Sans", system-ui, sans-serif';
      const safeTitle = donationTitle.length > 58 ? `${donationTitle.slice(0, 57)}…` : donationTitle;
      ctx.fillText(safeTitle, width / 2, 497);

      // Motto
      ctx.fillStyle = '#475569';
      ctx.font = '500 20px "DM Sans", system-ui, sans-serif';
      ctx.fillText('“Sağlık, paylaştıkça çoğalır. İyilik, elden ele.”', width / 2, 578);

      // Footer metadata inside certificate
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(96, 628);
      ctx.lineTo(width - 96, 628);
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.fillStyle = '#64748B';
      ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Tarih', 104, 666);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
      ctx.fillText(formattedDate, 104, 696);

      ctx.textAlign = 'center';
      ctx.fillStyle = '#64748B';
      ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Takip Kodu', width / 2, 666);
      ctx.fillStyle = '#0052CC';
      ctx.font = '700 20px "IBM Plex Mono", monospace';
      ctx.fillText(trackingCode, width / 2, 696);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#64748B';
      ctx.font = '500 16px "DM Sans", system-ui, sans-serif';
      ctx.fillText('Doğrulama', width - 104, 666);
      ctx.fillStyle = '#0F172A';
      ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
      ctx.fillText('İyilik Ağı · İzmir Buca', width - 104, 696);

      const fileName = `iyilik-agi-sertifika-${trackingCode.toLowerCase()}.png`;
      if (canvas.toBlob) {
        await new Promise<void>((resolve) => {
          canvas.toBlob((blob) => {
            if (blob) {
              const url = URL.createObjectURL(blob);
              const link = document.createElement('a');
              link.href = url;
              link.download = fileName;
              document.body.appendChild(link);
              link.click();
              document.body.removeChild(link);
              window.setTimeout(() => URL.revokeObjectURL(url), 1000);
            }
            resolve();
          }, 'image/png');
        });
      } else {
        const dataUrl = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.href = dataUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      }
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      data-hc="surface"
      className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-sm"
    >
      {/* Certificate Visual Preview */}
      <div data-hc="dark" className="bg-[#0F172A] px-5 py-4 text-white sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="rounded-lg bg-white px-2.5 py-1.5">
            <Logo compact />
          </div>
          <div className="text-left sm:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-blue-300">
              Sağlıkta Dayanışma Platformu
            </p>
            <p className="font-display text-sm font-bold text-white">
              Dijital Teşekkür ve Katkı Sertifikası
            </p>
          </div>
        </div>
      </div>

      <div className="h-1.5 w-full bg-[#0052CC]" aria-hidden="true" />

      <div className="p-5 sm:p-6">
        <div className="rounded-xl border border-[#0052CC]/20 bg-[#F8FAFC] p-5 text-center sm:p-6">
          <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-[#0052CC]/10 px-3 py-1 text-xs font-semibold text-[#0052CC]">
            <Award className="h-3.5 w-3.5" aria-hidden="true" />
            Teşekkür Belgesi
          </div>

          <p className="mt-3 text-xs leading-relaxed text-[#475569] sm:text-sm">
            Sağlıkta dayanışma ve şeffaf iyilik hareketimize kıymetli katkılarından dolayı
          </p>

          <p className="mt-2 break-words font-display text-xl font-bold text-[#0F172A] sm:text-2xl">
            {displayName}
          </p>

          <div className="mx-auto mt-3 inline-block max-w-full rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0F172A] sm:text-sm">
            {donationTitle}
          </div>

          <p className="mt-3 text-xs italic text-[#475569]">
            “Sağlık, paylaştıkça çoğalır. İyilik, elden ele.”
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-200 pt-4 text-xs">
            <div className="text-left">
              <p className="text-[#475569]">Tarih</p>
              <p className="mt-0.5 font-semibold text-[#0F172A] tabular-nums">{formattedDate}</p>
            </div>
            <div className="text-right">
              <p className="text-[#475569]">Takip Kodu</p>
              <p className="mt-0.5 font-mono font-semibold text-[#0052CC] tabular-nums">{trackingCode}</p>
            </div>
          </div>
        </div>

        {/* Anonymous Toggle + Action Buttons */}
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-[#475569]">
            <input
              type="checkbox"
              checked={isAnonymous}
              onChange={(e) => setIsAnonymous(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-[#0052CC] focus:ring-[#0052CC]"
            />
            Anonim Bağışçı olarak göster
          </label>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <button
              type="button"
              data-hc="primary"
              disabled={downloading}
              onClick={() => void handleDownloadPng()}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-[#0052CC] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#0043A8] disabled:opacity-60 sm:w-auto"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              {downloading ? 'Hazırlanıyor...' : 'PNG Olarak İndir'}
            </button>
            <button
              type="button"
              data-hc="secondary"
              onClick={handleCopyShareText}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-[#18181B] transition-colors hover:bg-slate-50 sm:w-auto"
            >
              {copiedShare ? (
                <Check className="h-4 w-4 text-emerald-600" aria-hidden="true" />
              ) : (
                <Share2 className="h-4 w-4" aria-hidden="true" />
              )}
              {copiedShare ? 'Paylaşım Metni Kopyalandı' : 'Paylaşım Metnini Kopyala'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
