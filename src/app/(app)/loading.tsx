import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function AppLoading() {
  return (
    <LoadingSpinner
      fullScreen
      size="lg"
      label="Opening your workspace"
      sublabel="Syncing designs, Brand Kits & templates..."
    />
  );
}
