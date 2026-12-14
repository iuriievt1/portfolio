import type { Metadata } from "next";

import { DescribeScreen } from "@/features/describe/describe-screen";

export const metadata: Metadata = {
  title: "Describe a scene",
};

export default function DescribePage() {
  return <DescribeScreen />;
}
