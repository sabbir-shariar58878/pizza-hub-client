import { Suspense } from "react";
import EditMenuItemClient from "./EditMenuItemClient";
import EditMenuItemSkeleton from "./EditMenuItemSkeleton";

export const metadata = {
  title: "Edit Menu Item — PizzaHub",
};

async function EditMenuItemContent({ params }) {
  const { id } = await params;
  return <EditMenuItemClient id={id} />;
}

export default function EditMenuItemPage({ params }) {
  return (
    <Suspense fallback={<EditMenuItemSkeleton />}>
      <EditMenuItemContent params={params} />
    </Suspense>
  );
}
