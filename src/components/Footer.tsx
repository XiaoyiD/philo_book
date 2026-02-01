import { footerSections } from '@/data/mockData';

export default function Footer() {
  return (
    <footer id="contact" className="bg-primary text-muted pt-16 pb-8 px-12 mt-40">
      <div className="max-w-[1000px] mx-auto grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-16 mb-12">
        {footerSections.map((section) => (
          <div key={section.id}>
            <h3 className="text-white mb-6 font-light tracking-[3px] text-sm">
              {section.title}
            </h3>

            {section.content && (
              <p className="text-sm leading-relaxed tracking-[1px]">
                {section.content}
              </p>
            )}

            {section.links && (
              <ul className="list-none">
                {section.links.map((link, index) => (
                  <li key={index} className="mb-3">
                    <a
                      href={link.href}
                      className="text-muted no-underline transition-colors duration-300 text-sm tracking-[1px] hover:text-white"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>

      <div className="text-center pt-12 border-t border-gray-600 text-xs tracking-[2px]">
        <p>&copy; 2026 哲思 · 以书为径，以思为光</p>
      </div>
    </footer>
  );
}
