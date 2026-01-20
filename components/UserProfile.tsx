"use client";

import { useUser, useClerk } from "@clerk/nextjs";
import { User, Mail, Calendar, Shield } from "lucide-react";


export default function UserProfile() {
  const { user, isLoaded } = useUser();
  const handleUpdateName = async () => {
    const newname = prompt("enter the new name :", user?.username || " ");
    if (newname) {
      await user?.update({ username: newname });
    }
  };
  const { openUserProfile } = useClerk();


  if (!user) return null;

  return (
    <div className="bg-card border border-border rounded-lg p-6 shadow-lg">
      <div className="flex items-center gap-4 mb-6">
        {user.imageUrl ? (
          <img
            src={user.imageUrl}
            alt={user.fullName || "User"}
            width={64}
            height={64}
            className="w-16 h-16 rounded-full object-cover"
          />
        ) : (
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
            <User className="w-8 h-8 text-primary" />
          </div>
        )}
        <div>
          <h3 className="text-xl font-semibold text-foreground">
            {user.fullName || "User"}
          </h3>
          <p className="text-sm text-muted-foreground">Profile Information</p>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-start gap-3">
          <Mail className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">Email</p>
            <p className="text-sm text-muted-foreground">
              {user.emailAddresses[0]?.emailAddress || "No email"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Calendar className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">Member Since</p>
            <p className="text-sm text-muted-foreground">
              {user.createdAt
                ? new Date(user.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })
                : "Unknown"}
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3">
          <Shield className="w-5 h-5 text-muted-foreground mt-0.5" />
          <div>
            <p className="text-sm font-medium text-foreground">
              Authentication Methods
            </p>
            <div className="flex flex-wrap gap-2 mt-1">
              {user.emailAddresses.length > 0 && (
                <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                  Email
                </span>
              )}
              {user.phoneNumbers.length > 0 && (
                <span className="px-2 py-1 bg-primary/10 text-primary rounded text-xs">
                  Phone
                </span>
              )}
              {user.externalAccounts.length > 0 && (
                <>
                  {user.externalAccounts.map((account) => (
                    <span
                      key={account.id}
                      className="px-2 py-1 bg-primary/10 text-primary rounded text-xs"
                    >
                      {account.provider.charAt(0).toUpperCase() +
                        account.provider.slice(1)}
                    </span>
                  ))}
                </>
              )}
              {user.emailAddresses.length === 0 &&
                user.phoneNumbers.length === 0 &&
                user.externalAccounts.length === 0 && (
                  <span className="text-xs text-muted-foreground">
                    No methods configured
                  </span>
                )}
            </div>
          </div>
        </div>

        {user.username && (
          <div className="flex items-start gap-3">
            <User className="w-5 h-5 text-muted-foreground mt-0.5" />
            <div>
              <p className="text-sm font-medium text-foreground">Username</p>
              <p className="text-sm text-muted-foreground">{user.username}</p>
              <button onClick={() => openUserProfile()} className="mt-3 w-full sm:w-auto px-4 py-2 text-sm font-medium text-foreground bg-secondary hover:bg-secondary/80 border border-border rounded-lg transition-all active:scale-95 shadow-sm">Change Name</button>

            </div>
          </div>
        )}
      </div>
    </div>
  );
}
