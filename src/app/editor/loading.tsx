import { LoadingSpinner } from "@/components/ui/LoadingSpinner";

export default function EditorLoading() {
  return (
    <LoadingSpinner
      fullScreen
      size="lg"
      label="Initializing Studio Canvas"
      sublabel="Loading layers, fonts & 3D inspection stage..."
    />
  );
}
