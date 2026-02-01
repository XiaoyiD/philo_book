import { categories } from '@/data/mockData';

export default function Categories() {
  return (
    <section className="max-w-[1000px] mx-auto my-32 px-12">
      <h2 className="text-2xl font-light tracking-[8px] mb-16 text-center text-primary">
        选集
      </h2>

      <div className="flex justify-center gap-16 flex-wrap">
        {categories.map((category) => (
          <div
            key={category.id}
            className="text-center cursor-pointer transition-transform duration-300 hover:-translate-y-1 group"
          >
            <h3 className="text-base font-light tracking-[4px] text-secondary transition-colors duration-300 group-hover:text-primary">
              {category.name}
            </h3>
            <div className="w-10 h-px bg-gray-300 mx-auto mt-4 transition-all duration-300 group-hover:w-16 group-hover:bg-primary" />
          </div>
        ))}
      </div>
    </section>
  );
}
