import { SkeletonListPage } from "@/components/ui/skeleton/PageSkeletons";

export default function Loading() {
  return <SkeletonListPage rows={5} cols={4} />;
}