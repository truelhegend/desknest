"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { signOut } from "next-auth/react";
import { LogOut, MapPin, Package, Plus, User, XCircle } from "lucide-react";
import { toast } from "sonner";
import { formatPrice, formatDate, getInitials } from "@/lib/utils";
import { ORDER_STATUS_FLOW } from "@/lib/constants";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AddressData, OrderData } from "@/types";

type Profile = { name: string | null; email: string | null; image: string | null };
type AddressRecord = AddressData & { id: string; label: string };
type AccountData = { user: Profile; orders: OrderData[]; addresses: AddressRecord[] };

const STATUS_LABEL = (status: string) =>
  ORDER_STATUS_FLOW.find((s) => s.key === status)?.label ?? status;

const STATUS_VARIANT: Record<string, "default" | "secondary" | "outline" | "gold"> = {
  PROCESSING: "secondary",
  CONFIRMED: "outline",
  SHIPPED: "gold",
  OUT_FOR_DELIVERY: "gold",
  DELIVERED: "default",
  CANCELLED: "outline",
  REFUNDED: "outline",
};

const EMPTY_ADDRESS: Omit<AddressRecord, "id"> = {
  label: "Home",
  fullName: "",
  street: "",
  city: "",
  state: "",
  zip: "",
  country: "United States",
  phone: "",
};

export default function AccountPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AccountData | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [name, setName] = useState("");
  const [addingAddress, setAddingAddress] = useState(false);
  const [savingAddress, setSavingAddress] = useState(false);
  const [addressDraft, setAddressDraft] = useState(EMPTY_ADDRESS);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return null;
        }
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Failed to load account.");
        return json as AccountData;
      })
      .then((account) => {
        if (account) {
          setData(account);
          setName(account.user.name ?? "");
        }
      })
      .catch((e) => toast.error(e instanceof Error ? e.message : "Failed to load account."))
      .finally(() => setLoading(false));
  }, [router]);

  async function updateProfile() {
    setSavingName(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not update profile.");
      setData((prev) => (prev ? { ...prev, user: json.user } : prev));
      toast.success("Profile updated.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Could not update profile.");
    } finally {
      setSavingName(false);
    }
  }

  async function addAddress(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSavingAddress(true);
    try {
      const res = await fetch("/api/account/addresses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addressDraft),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not save address.");
      setData((prev) =>
        prev ? { ...prev, addresses: [...prev.addresses, json as AddressRecord] } : prev
      );
      setAddressDraft(EMPTY_ADDRESS);
      setAddingAddress(false);
      toast.success("Address saved.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save address.");
    } finally {
      setSavingAddress(false);
    }
  }

  async function cancelOrder(orderId: string) {
    if (!confirm("Are you sure you want to cancel this order?")) return;
    setCancellingId(orderId);
    try {
      const res = await fetch(`/api/orders/${orderId}/cancel`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to cancel order.");
      setData((prev) =>
        prev
          ? {
              ...prev,
              orders: prev.orders.map((o) =>
                o.id === orderId ? { ...o, status: "CANCELLED" as const } : o
              ),
            }
          : prev
      );
      toast.success("Order cancelled.");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Failed to cancel order.");
    } finally {
      setCancellingId(null);
    }
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="h-6 w-40 animate-pulse rounded bg-secondary" />
        <div className="mt-8 h-64 animate-pulse rounded-2xl bg-secondary" />
      </section>
    );
  }

  if (!data) return null;

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <div className="flex items-center gap-4">
        <Avatar className="h-16 w-16 border bg-secondary">
          <AvatarImage src={data.user.image ?? undefined} alt={data.user.name ?? "Profile"} />
          <AvatarFallback className="text-lg">{getInitials(data.user.name)}</AvatarFallback>
        </Avatar>
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight">
            {data.user.name || "My Account"}
          </h1>
          <p className="text-sm text-muted-foreground">{data.user.email}</p>
        </div>
        <Button
          variant="outline"
          className="ml-auto"
          onClick={() => signOut({ callbackUrl: "/login" })}
        >
          <LogOut className="mr-2 h-4 w-4" /> Sign out
        </Button>
      </div>

      <Tabs defaultValue="orders" className="mt-8">
        <TabsList>
          <TabsTrigger value="orders" className="gap-2">
            <Package className="h-4 w-4" /> Orders
          </TabsTrigger>
          <TabsTrigger value="addresses" className="gap-2">
            <MapPin className="h-4 w-4" /> Addresses
          </TabsTrigger>
          <TabsTrigger value="profile" className="gap-2">
            <User className="h-4 w-4" /> Profile
          </TabsTrigger>
        </TabsList>

        {/* Orders */}
        <TabsContent value="orders" className="mt-6">
          {data.orders.length === 0 ? (
            <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card px-6 py-16 text-center">
              <div className="relative h-20 w-20 overflow-hidden rounded-2xl border bg-secondary">
                <Image
                  src="/images/product-9.png"
                  alt="DeskNest organizer"
                  width={80}
                  height={80}
                  className="h-full w-full object-cover opacity-60"
                />
              </div>
              <div>
                <h2 className="font-display text-xl font-semibold">No orders yet</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  When you place an order it will show up here.
                </p>
              </div>
              <Button asChild className="mt-2">
                <Link href="/shop">Shop Organizers</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {data.orders.map((order) => (
                <div key={order.id} className="rounded-2xl border bg-card p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-display text-lg font-semibold">{order.orderNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(order.createdAt)} · {order.items.reduce((n, i) => n + i.quantity, 0)}{" "}
                        item(s)
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={STATUS_VARIANT[order.status] ?? "secondary"}>
                        {STATUS_LABEL(order.status)}
                      </Badge>
                      <p className="font-semibold">{formatPrice(order.total)}</p>
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {order.items.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 rounded-xl border bg-background p-2 pr-4"
                      >
                        {item.image ? (
                          <Image
                            src={item.image}
                            alt={item.name}
                            width={48}
                            height={48}
                            className="h-12 w-12 rounded-lg object-cover"
                          />
                        ) : (
                          <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-secondary text-xs text-muted-foreground">
                            {item.name.slice(0, 1)}
                          </span>
                        )}
                        <div>
                          <p className="text-sm font-medium">{item.name}</p>
                          <p className="text-xs text-muted-foreground">Qty {item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex gap-3">
                    <Button asChild size="sm" variant="outline">
                      <Link href="/track-order">Track</Link>
                    </Button>
                    {(order.status === "PROCESSING" || order.status === "CONFIRMED") && (
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-red-500 hover:text-red-600"
                        disabled={cancellingId === order.id}
                        onClick={() => cancelOrder(order.id)}
                      >
                        <XCircle className="mr-1.5 h-3.5 w-3.5" /> Cancel
                      </Button>
                    )}
                    <Button asChild size="sm" variant="ghost">
                      <Link href="/contact">Need help?</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* Addresses */}
        <TabsContent value="addresses" className="mt-6">
          <div className="grid gap-4 sm:grid-cols-2">
            {data.addresses.map((address) => (
              <div key={address.id} className="rounded-2xl border bg-card p-5">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold uppercase tracking-wide">{address.label}</p>
                </div>
                <address className="mt-2 text-sm not-italic text-muted-foreground">
                  {address.fullName}
                  <br />
                  {address.street}
                  <br />
                  {address.city}
                  {address.state ? `, ${address.state}` : ""} {address.zip}
                  <br />
                  {address.country}
                  {address.phone ? `\n${address.phone}` : ""}
                </address>
              </div>
            ))}
            {addingAddress ? (
              <form
                onSubmit={addAddress}
                className="rounded-2xl border bg-card p-5"
              >
                <div className="grid gap-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="addrLabel">Label</Label>
                    <Input
                      id="addrLabel"
                      value={addressDraft.label}
                      onChange={(e) => setAddressDraft({ ...addressDraft, label: e.target.value })}
                      placeholder="Home"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="addrName">Full name *</Label>
                    <Input
                      id="addrName"
                      required
                      value={addressDraft.fullName}
                      onChange={(e) => setAddressDraft({ ...addressDraft, fullName: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <Label htmlFor="addrStreet">Street *</Label>
                    <Input
                      id="addrStreet"
                      required
                      value={addressDraft.street}
                      onChange={(e) => setAddressDraft({ ...addressDraft, street: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="addrCity">City *</Label>
                      <Input
                        id="addrCity"
                        required
                        value={addressDraft.city}
                        onChange={(e) => setAddressDraft({ ...addressDraft, city: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addrState">State</Label>
                      <Input
                        id="addrState"
                        value={addressDraft.state}
                        onChange={(e) => setAddressDraft({ ...addressDraft, state: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <Label htmlFor="addrZip">ZIP *</Label>
                      <Input
                        id="addrZip"
                        required
                        value={addressDraft.zip}
                        onChange={(e) => setAddressDraft({ ...addressDraft, zip: e.target.value })}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="addrCountry">Country</Label>
                      <Input
                        id="addrCountry"
                        value={addressDraft.country}
                        onChange={(e) => setAddressDraft({ ...addressDraft, country: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button type="submit" size="sm" disabled={savingAddress}>
                      {savingAddress ? "Saving…" : "Save"}
                    </Button>
                    <Button type="button" size="sm" variant="ghost" onClick={() => setAddingAddress(false)}>
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => setAddingAddress(true)}
                className="flex min-h-40 flex-col items-center justify-center gap-2 rounded-2xl border border-dashed text-muted-foreground transition-colors hover:border-[hsl(var(--brand-pink))] hover:text-foreground"
              >
                <Plus className="h-6 w-6" />
                <span className="text-sm font-medium">Add an address</span>
              </button>
            )}
          </div>
        </TabsContent>

        {/* Profile */}
        <TabsContent value="profile" className="mt-6">
          <div className="max-w-md rounded-2xl border bg-card p-6">
            <h2 className="font-display text-lg font-semibold">Profile</h2>
            <div className="mt-4 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="profileName">Name</Label>
                <Input id="profileName" value={name} onChange={(e) => setName(e.target.value)} />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="profileEmail">Email</Label>
                <Input id="profileEmail" value={data.user.email ?? ""} disabled />
              </div>
              <Button onClick={updateProfile} disabled={savingName}>
                {savingName ? "Saving…" : "Save Changes"}
              </Button>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </section>
  );
}
