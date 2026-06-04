"use client";

import { UserX, UserCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface UserData {
  id: string;
  name: string;
  email: string;
  role: "TUTOR" | "STUDENT" | "ADMIN";
  status: "ACTIVE" | "BANNED";
  created_at: string;
}

const ROLES = ["STUDENT", "TUTOR", "ADMIN"] as const;

export function UsersTable() {
  const [users, setUsers] = useState<UserData[]>([]);
  const [loadingUserId, setLoadingUserId] = useState<string | null>(null);

  useEffect(() => {
    fetch(`${process.env.NEXT_PUBLIC_API_URL}/admin/users/`, {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => {
        setUsers(data.users);
      })
      .catch((error) => {
        console.error("Error fetching users:", error);
      });
  }, []);

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const handleRoleChange = async (userId: string, newRole: string) => {
    setLoadingUserId(userId);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${userId}/role`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ role: newRole }),
        },
      );
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, role: newRole as UserData["role"] } : u,
          ),
        );
      } else {
        const err = await res.json();
        console.error("Failed to update role:", err.message);
      }
    } catch (error) {
      console.error("Error updating role:", error);
    } finally {
      setLoadingUserId(null);
    }
  };

  const handleToggleStatus = async (userId: string, currentStatus: string) => {
    const newStatus = currentStatus === "ACTIVE" ? "BANNED" : "ACTIVE";
    setLoadingUserId(userId);
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_URL}/admin/users/${userId}`,
        {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        },
      );
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) =>
            u.id === userId ? { ...u, status: newStatus as UserData["status"] } : u,
          ),
        );
      } else {
        const err = await res.json();
        console.error("Failed to update status:", err.message);
      }
    } catch (error) {
      console.error("Error updating status:", error);
    } finally {
      setLoadingUserId(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold tracking-tight text-foreground">
            User Management
          </h2>
          <p className="text-sm text-muted-foreground">
            Manage system access, roles, and status profiles.
          </p>
        </div>
      </div>

      <div className="rounded-md border border-border bg-card overflow-hidden">
        <div className="w-full overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead className="bg-muted/50 text-muted-foreground font-medium border-b border-border text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-3.5 font-semibold text-left">User</th>
                <th className="px-6 py-3.5 font-semibold text-left">Role</th>
                <th className="px-6 py-3.5 font-semibold text-left">Status</th>
                <th className="px-6 py-3.5 font-semibold text-left">
                  Joined Date
                </th>
                <th className="px-6 py-3.5 font-semibold text-right">
                  Actions
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-border">
              {users.map((user) => (
                <tr
                  key={user.id}
                  className="hover:bg-muted/40 transition-colors group"
                >
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex flex-col">
                      <span className="font-medium text-foreground text-sm group-hover:text-primary transition-colors">
                        {user.name}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {user.email}
                      </span>
                    </div>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <select
                      value={user.role}
                      disabled={loadingUserId === user.id}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      className={cn(
                        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border border-border bg-secondary text-secondary-foreground cursor-pointer disabled:opacity-50",
                        "focus:outline-none focus:ring-2 focus:ring-primary",
                      )}
                    >
                      {ROLES.map((role) => (
                        <option key={role} value={role}>
                          {role}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide",
                        user.status === "ACTIVE" &&
                          "bg-emerald-500/10 text-emerald-500 dark:bg-emerald-500/20",
                        user.status === "BANNED" &&
                          "bg-destructive/10 text-destructive dark:bg-destructive/20",
                      )}
                    >
                      <span
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          user.status === "ACTIVE" && "bg-emerald-500",
                          user.status === "BANNED" && "bg-destructive",
                        )}
                      />
                      {user.status}
                    </span>
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-muted-foreground text-sm">
                    {formatDate(user.created_at)}
                  </td>

                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        title={
                          user.status === "ACTIVE"
                            ? "Ban User"
                            : "Unban User"
                        }
                        disabled={loadingUserId === user.id}
                        className={cn(
                          "p-1.5 rounded-md hover:bg-accent transition-all disabled:opacity-50",
                          user.status === "ACTIVE"
                            ? "text-destructive hover:bg-destructive/10"
                            : "text-emerald-500 hover:bg-emerald-500/10",
                        )}
                        onClick={() => handleToggleStatus(user.id, user.status)}
                      >
                        {user.status === "ACTIVE" ? (
                          <UserX size={16} />
                        ) : (
                          <UserCheck size={16} />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
