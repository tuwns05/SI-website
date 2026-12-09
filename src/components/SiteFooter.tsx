import type { ReactNode } from 'react';
import { Globe, Mail, MessageSquare, Phone } from 'lucide-react';

export interface FooterLinkItem {
  label: string;
  href: string;
}

export interface FooterColumnGroup {
  heading: string;
  links: FooterLinkItem[];
}

export interface FooterChannelItem {
  label: string;
  href: string;
  icon: ReactNode;
  external?: boolean;
}

export interface SiteFooterProps {
  brandWatermark?: string;
  columns?: FooterColumnGroup[];
  channels?: FooterChannelItem[];
  copyright?: string;
  legalLinks?: FooterLinkItem[];
  statusText?: string;
  onNavigate?: (href: string) => void;
}

const DEFAULT_COLUMNS: FooterColumnGroup[] = [
  {
    heading: 'GIẢI PHÁP',
    links: [
      { label: 'Tư vấn hạ tầng CNTT', href: '#/dich-vu' },
      { label: 'Chuyển đổi số & AI', href: '#/dich-vu' },
      { label: 'Hệ thống thông tin nguồn', href: '#/dich-vu' },
      { label: 'Truyền thanh thông minh AI', href: '#/dich-vu' },
      { label: 'Trợ lý ảo cơ quan Gia Lai', href: '#/dich-vu' },
    ],
  },
  {
    heading: 'LĨNH VỰC',
    links: [
      { label: 'Hạ tầng máy tính', href: '#/' },
      { label: 'Nền tảng dữ liệu hợp nhất', href: '#/' },
      { label: 'Tự động hóa điều hành', href: '#/dich-vu' },
      { label: 'Truyền thông cơ sở', href: '#/tin-tuc' },
    ],
  },
  {
    heading: 'CÔNG TY',
    links: [
      { label: 'Giới thiệu SI', href: '#/gioi-thieu' },
      { label: 'Tầm nhìn & Sứ mệnh', href: '#/gioi-thieu' },
      { label: 'Giá trị cốt lõi', href: '#/gioi-thieu' },
      { label: 'Tin tức & Dự án', href: '#/tin-tuc' },
      { label: 'Thông tin pháp lý', href: '#/gioi-thieu' },
    ],
  },
  {
    heading: 'LIÊN HỆ',
    links: [
      { label: 'Gửi nhu cầu tư vấn', href: '#/lien-he' },
      { label: 'Hotline: 0347 775 677', href: 'tel:0347775677' },
      { label: 'MST: 4101699487', href: '#/gioi-thieu' },
      { label: '44 Phan Bá Vành, Quy Nhơn Đông', href: '#/lien-he' },
    ],
  },
];

const DEFAULT_CHANNELS: FooterChannelItem[] = [
  {
    label: 'Gọi điện 0347 775 677',
    href: 'tel:0347775677',
    icon: <Phone className="h-4 w-4" strokeWidth={1.8} />,
  },
  {
    label: 'Zalo SI',
    href: 'https://zalo.me/0347775677',
    icon: <MessageSquare className="h-4 w-4" strokeWidth={1.8} />,
    external: true,
  },
  {
    label: 'WhatsApp SI',
    href: 'https://wa.me/84347775677',
    icon: <Globe className="h-4 w-4" strokeWidth={1.8} />,
    external: true,
  },
  {
    label: 'Liên hệ trực tuyến',
    href: '#/lien-he',
    icon: <Mail className="h-4 w-4" strokeWidth={1.8} />,
  },
];

const DEFAULT_LEGAL_LINKS: FooterLinkItem[] = [
  { label: 'Trang chủ', href: '#/' },
  { label: 'Chính sách bảo mật', href: '#/chinh-sach-bao-mat' },
];

/**
 * Minimalist rounded-3xl footer inspired by @efferd/footer-14, adapted to SI Systems
 * light cool-slate palette (#f4f8fc / #ffffff / #081220 / #01B2FD) and typography.
 */
export function SiteFooter({
  brandWatermark = 'SUPER INTELLIGENCE',
  columns = DEFAULT_COLUMNS,
  channels = DEFAULT_CHANNELS,
  copyright = '© 2026 Công ty Cổ phần Hệ thống Thông tin SI. Bảo lưu mọi quyền.',
  legalLinks = DEFAULT_LEGAL_LINKS,
  statusText = 'Hệ thống vận hành ổn định',
  onNavigate,
}: SiteFooterProps) {
  const handleInternalClick = (href: string) => {
    if (onNavigate && href.startsWith('#/')) {
      onNavigate(href);
    }
  };

  return (
    <footer
      role="contentinfo"
      className="bg-[#f4f8fc] px-4 py-10 font-['Montserrat',sans-serif] text-[#081220] sm:px-8 md:py-14"
    >
      <div className="mx-auto max-w-[1280px] rounded-3xl border border-[#dbe5f0] bg-white p-8 md:p-12">
        {/* Top 5-column navigation + square icon channels */}
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          {columns.slice(0, 4).map((col) => (
            <div key={col.heading}>
              <h3 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[#081220]">
                {col.heading}
              </h3>
              <ul className="space-y-3">
                {col.links.map((item) => (
                  <li key={item.label}>
                    <a
                      href={item.href}
                      onClick={() => handleInternalClick(item.href)}
                      className="text-sm text-[#3b4f68] transition-colors duration-200 hover:text-[#0068c9]"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <div className="col-span-2 flex items-start gap-2.5 md:col-span-1 md:justify-end">
            {channels.map((ch) => (
              <a
                key={ch.label}
                href={ch.href}
                target={ch.external ? '_blank' : undefined}
                rel={ch.external ? 'noopener noreferrer' : undefined}
                aria-label={ch.label}
                onClick={() => handleInternalClick(ch.href)}
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dbe5f0] text-[#1e2d42] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#01B2FD] hover:bg-[#f4f8fc] hover:text-[#0068c9]"
              >
                {ch.icon}
              </a>
            ))}
          </div>
        </div>

        {/* Middle oversized subtle outlined brand watermark */}
        <div className="mt-12 overflow-hidden pt-2 text-center md:mt-16" aria-hidden="true">
          <p className="select-none whitespace-nowrap font-['Roboto','Montserrat',sans-serif] text-[clamp(1.6rem,6vw,6rem)] font-bold uppercase leading-none tracking-tight text-white [-webkit-text-stroke:1.25px_#dde7f3]">
            {brandWatermark}
          </p>
        </div>

        {/* Bottom bar */}
        <div className="mt-4 flex flex-col items-center justify-between gap-4 border-t border-[#e2ebf4] pt-6 text-xs text-[#3b4f68] sm:flex-row">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 sm:justify-start">
            <span>{copyright}</span>
            {legalLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={() => handleInternalClick(link.href)}
                className="transition-colors hover:text-[#0068c9]"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="inline-flex items-center gap-2 font-medium text-[#081220]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#01B2FD]" aria-hidden="true" />
            <span>{statusText}</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default SiteFooter;
