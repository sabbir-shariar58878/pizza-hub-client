import { Suspense } from "react";
import MenuDetailClient from "./MenuDetailClient";
import MenuDetailSkeleton from "./MenuDetailSkeleton";

export async function generateMetadata({ params }) {
  const { id } = await params;
  return {
    title: `Pizza Details — PizzaHub`,
    description: `View pizza details and place an order on PizzaHub (${id}).`,
  };
}

async function MenuDetailContent({ params }) {
  const { id } = await params;
  return <MenuDetailClient id={id} />;
}

export default function MenuDetailPage({ params }) {
  return (
    <Suspense fallback={<MenuDetailSkeleton />}>
      <MenuDetailContent params={params} />
    </Suspense>
  );
}
