import { useAppSelector } from "@/app/hooks";

export default function Home() {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <div className="flex items-center justify-center flex-col gap-8 flex-1">
      <h1 className="text-4xl font-bold">Hello, {user?.name}!</h1>
    </div>
  );
}
