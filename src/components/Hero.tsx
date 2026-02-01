import { heroData } from '@/data/mockData';

export default function Hero() {
  return (
    <section className="max-w-[1000px] mx-auto mt-24 mb-32 px-12 text-center">
      <h1 className="text-5xl font-light tracking-[12px] mb-8 text-primary">
        {heroData.title}
      </h1>
      <p className="text-base text-muted tracking-[4px] font-light mb-16">
        {heroData.subtitle}
      </p>
      <div className="w-full h-[400px] bg-[#d8d5d0] flex items-center justify-center rounded-sm relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-black/5 to-transparent" />
        <div className="absolute w-40 h-40 border-2 border-secondary/20 rounded-full" />
        <p className="text-xl text-secondary italic tracking-[2px] z-10">
          {heroData.quote}
        </p>
      </div>
    </section>
  );
}
