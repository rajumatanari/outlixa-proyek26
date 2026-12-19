import { SkeletonListPage } from "@/components/ui/skeleton/PageSkeletons";

export default function Loading() {
  return <SkeletonListPage rows={4} cols={4} action={false} />;
}