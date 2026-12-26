import { Metadata } from "next";
import { PeopleList } from "@/features/users/components/people-list";

export const metadata: Metadata = { title: "Users" };

const Users = () => <PeopleList />;

export default Users;
