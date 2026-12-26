import { Metadata } from "next";
import { ApplicationsPage } from "@/features/applications/components/applications-page";

export const metadata: Metadata = { title: "Applications" };

const Applications = () => <ApplicationsPage />;

export default Applications;
