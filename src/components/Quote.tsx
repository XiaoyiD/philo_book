import { quote } from '@/data/mockData';

export default function Quote() {
  return (
    <section className="max-w-[700px] mx-auto my-40 px-12 text-center">
      <p className="text-2xl italic text-secondary leading-loose tracking-[1px] font-light">
        {quote.text}
      </p>
      <p className="mt-8 text-sm text-muted tracking-[3px]">
        — {quote.author}
      </p>
    </section>
  );
}
