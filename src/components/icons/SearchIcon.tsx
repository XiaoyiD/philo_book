export default function SearchIcon() {
  return (
    <div className="w-5 h-5 border-[1.5px] border-secondary rounded-full relative cursor-pointer transition-all duration-300 group-hover:border-primary">
      <span className="absolute w-2 h-[1.5px] bg-secondary -bottom-1 -right-1 rotate-[-45deg] transition-colors duration-300 group-hover:bg-primary" />
    </div>
  );
}
