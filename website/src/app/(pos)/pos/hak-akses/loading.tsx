import { SkeletonListPage } from "@/components/ui/skeleton/PageSkeletons";

export default function Loading() {
  return <SkeletonListPage rows={10} cols={5} action={false} />;
}