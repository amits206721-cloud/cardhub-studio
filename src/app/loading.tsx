import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function RootLoading() {
  return (
    <LoadingSpinner
      fullScreen
      size="lg"
      label="Loading CardHub Atelier"
      sublabel="Preparing your 3D studio experience..."
    />
  );
}
