export type Person = {
  id: string;
  name: string;
  campus: string;
  email: string;
  bio: string;
};
export type Listing = {
  id: string;
  ownerId: string;
  title: string;
  category: string;
  condition: string;
  description: string;
  lookingFor: string;
  image: string;
  created: string;
  status: "available" | "reserved" | "swapped" | "archived";
};
export type Swap = {
  id: string;
  requesterId: string;
  wantedId: string;
  offeredId: string;
  note: string;
  status: "pending" | "accepted" | "declined" | "cancelled" | "completed";
  created: string;
  completedBy: string[];
};
export type State = {
  version: 1;
  currentId: string;
  people: Person[];
  listings: Listing[];
  swaps: Swap[];
  saved: Record<string, string[]>;
  messages: {
    id: string;
    swapId: string;
    senderId: string;
    text: string;
    date: string;
  }[];
};
const date = (n = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return d.toISOString().slice(0, 10);
};
export const categories = [
  "All items",
  "Books",
  "Electronics",
  "Furniture",
  "Home & living",
  "Bikes",
  "Other",
];
export function seed(): State {
  return {
    version: 1,
    currentId: "u1",
    people: [
      {
        id: "u1",
        name: "Alex Chen",
        campus: "NJIT",
        email: "alex@example.test",
        bio: "Making more room, and giving useful things a second chapter.",
      },
      {
        id: "u2",
        name: "Maya Patel",
        campus: "NJIT",
        email: "maya@example.test",
        bio: "Grad student, book collector, and a believer in reusing what we already have.",
      },
      {
        id: "u3",
        name: "Ravi Kumar",
        campus: "NJIT",
        email: "ravi@example.test",
        bio: "Always looking for a good read and a useful swap.",
      },
      {
        id: "u4",
        name: "Emma Wilson",
        campus: "Rutgers",
        email: "emma@example.test",
        bio: "Swapping things I no longer need for things I do.",
      },
    ],
    listings: [
      {
        id: "l1",
        ownerId: "u2",
        title: "Calculus & linear algebra set",
        category: "Books",
        condition: "Like new",
        description:
          "Two well-kept textbooks from my first year. A few pencil notes in the margins, no missing pages. Perfect for your next semester.",
        lookingFor: "A desk chair or a small bookshelf",
        image: "books",
        created: date(-1),
        status: "available",
      },
      {
        id: "l2",
        ownerId: "u3",
        title: "Adjustable study lamp",
        category: "Home & living",
        condition: "Good",
        description:
          "Warm white light with an adjustable arm. Works well for late-night reading. Includes its power adapter.",
        lookingFor: "Books, a plant, or kitchen supplies",
        image: "lamp",
        created: date(-2),
        status: "available",
      },
      {
        id: "l3",
        ownerId: "u1",
        title: "A comfy desk chair",
        category: "Furniture",
        condition: "Good",
        description:
          "A simple, comfortable desk chair. The height adjustment works smoothly. Small signs of use on the seat. Pickup near campus.",
        lookingFor: "Textbooks or noise-cancelling headphones",
        image: "chair",
        created: date(-3),
        status: "available",
      },
      {
        id: "l4",
        ownerId: "u4",
        title: "Over-ear headphones",
        category: "Electronics",
        condition: "Like new",
        description:
          "Comfortable wireless headphones with the original charging cable. Used occasionally for studying. Battery still holds a good charge.",
        lookingFor: "A compact monitor or a small desk",
        image: "headphones",
        created: date(-1),
        status: "available",
      },
      {
        id: "l5",
        ownerId: "u1",
        title: "24-inch desk monitor",
        category: "Electronics",
        condition: "Good",
        description:
          "A reliable second screen for coding and classwork. HDMI cable included. No dead pixels that I have noticed.",
        lookingFor: "A bike or storage shelves",
        image: "monitor",
        created: date(-4),
        status: "available",
      },
      {
        id: "l6",
        ownerId: "u2",
        title: "City bike, ready to ride",
        category: "Bikes",
        condition: "Good",
        description:
          "A practical bike for short trips around campus. Recently inflated tires and working brakes. Try it before we swap.",
        lookingFor: "A monitor or a good desk chair",
        image: "bike",
        created: date(-2),
        status: "available",
      },
      {
        id: "l7",
        ownerId: "u3",
        title: "A little green for your room",
        category: "Home & living",
        condition: "Like new",
        description:
          "An easy-care pothos in a terracotta pot. It enjoys indirect light and an occasional drink. Happy to share care tips.",
        lookingFor: "A book you enjoyed",
        image: "plant",
        created: date(),
        status: "available",
      },
      {
        id: "l8",
        ownerId: "u4",
        title: "Weekend canvas backpack",
        category: "Other",
        condition: "Good",
        description:
          "A sturdy canvas bag with a laptop sleeve and roomy front pocket. Freshly cleaned and ready for another semester.",
        lookingFor: "Kitchenware or art supplies",
        image: "bag",
        created: date(-5),
        status: "available",
      },
    ],
    swaps: [
      {
        id: "s1",
        requesterId: "u1",
        wantedId: "l1",
        offeredId: "l3",
        note: "Would you like to trade your textbooks for my desk chair? I can meet near the library after class.",
        status: "pending",
        created: date(-1),
        completedBy: [],
      },
      {
        id: "s2",
        requesterId: "u2",
        wantedId: "l5",
        offeredId: "l6",
        note: "Your monitor would be great for my coursework. Would my city bike be a useful swap for you?",
        status: "pending",
        created: date(),
        completedBy: [],
      },
    ],
    saved: { u1: ["l1", "l2"], u2: ["l3"] },
    messages: [
      {
        id: "m1",
        swapId: "s1",
        senderId: "u1",
        text: "Hi Maya! Would you be interested in a chair-for-books swap?",
        date: date(-1) + "T11:00:00",
      },
      {
        id: "m2",
        swapId: "s1",
        senderId: "u2",
        text: "Hi Alex! That sounds useful. Is the chair height adjustable?",
        date: date(-1) + "T12:00:00",
      },
      {
        id: "m3",
        swapId: "s2",
        senderId: "u2",
        text: "Hi! I sent a swap request for your monitor. Happy to meet on campus so you can try the bike.",
        date: date() + "T09:00:00",
      },
    ],
  };
}
export function requestSwap(
  state: State,
  wantedId: string,
  offeredId: string,
  note: string,
  id: string,
  at: string,
): State {
  const wanted = state.listings.find((l) => l.id === wantedId),
    offered = state.listings.find((l) => l.id === offeredId);
  if (
    !wanted ||
    !offered ||
    wanted.ownerId === state.currentId ||
    offered.ownerId !== state.currentId ||
    wanted.status !== "available" ||
    offered.status !== "available"
  )
    throw new Error(
      "Choose an available item from another student and an available item of your own.",
    );
  if (
    state.swaps.some(
      (s) =>
        s.requesterId === state.currentId &&
        s.wantedId === wantedId &&
        ["pending", "accepted"].includes(s.status),
    )
  )
    throw new Error("You already have an active request for this item.");
  return {
    ...state,
    swaps: [
      {
        id,
        requesterId: state.currentId,
        wantedId,
        offeredId,
        note: note.trim(),
        status: "pending",
        created: at,
        completedBy: [],
      },
      ...state.swaps,
    ],
  };
}
export function transitionSwap(
  state: State,
  id: string,
  action: "accept" | "decline" | "cancel" | "complete",
): State {
  const swap = state.swaps.find((s) => s.id === id);
  if (!swap) throw new Error("Swap request not found.");
  const wanted = state.listings.find((l) => l.id === swap.wantedId)!,
    offered = state.listings.find((l) => l.id === swap.offeredId)!;
  const incoming = wanted.ownerId === state.currentId,
    member = incoming || swap.requesterId === state.currentId;
  if (!member) throw new Error("This request belongs to other students.");
  let next: Swap = { ...swap, completedBy: [...swap.completedBy] };
  if (action === "accept") {
    if (
      !incoming ||
      swap.status !== "pending" ||
      wanted.status !== "available" ||
      offered.status !== "available"
    )
      throw new Error("This request can no longer be accepted.");
    next.status = "accepted";
  }
  if (action === "decline") {
    if (!incoming || swap.status !== "pending")
      throw new Error("Only a pending incoming request can be declined.");
    next.status = "declined";
  }
  if (action === "cancel") {
    if (
      !["pending", "accepted"].includes(swap.status) ||
      (!incoming && swap.requesterId !== state.currentId) ||
      (incoming && swap.status === "pending")
    )
      throw new Error("This request cannot be cancelled from this view.");
    next.status = "cancelled";
  }
  if (action === "complete") {
    if (
      swap.status !== "accepted" ||
      swap.completedBy.includes(state.currentId)
    )
      throw new Error(
        "Your handover confirmation is already recorded or the swap is not accepted.",
      );
    next.completedBy.push(state.currentId);
    if (next.completedBy.length === 2) next.status = "completed";
  }
  const involved = (listingId: string) =>
    listingId === wanted.id || listingId === offered.id;
  const listings = state.listings.map((l) =>
    involved(l.id)
      ? {
          ...l,
          status:
            next.status === "accepted"
              ? ("reserved" as const)
              : next.status === "completed"
                ? ("swapped" as const)
                : swap.status === "accepted" && next.status === "cancelled"
                  ? ("available" as const)
                  : l.status,
        }
      : l,
  );
  const swaps = state.swaps.map((s) =>
    s.id === id
      ? next
      : action === "accept" &&
          s.status === "pending" &&
          (involved(s.wantedId) || involved(s.offeredId))
        ? { ...s, status: "declined" as const }
        : s,
  );
  return { ...state, listings, swaps };
}
export function archiveListing(state: State, id: string): State {
  const item = state.listings.find((l) => l.id === id);
  if (!item || item.ownerId !== state.currentId || item.status !== "available")
    throw new Error("Only your available listings can be archived.");
  return {
    ...state,
    listings: state.listings.map((l) =>
      l.id === id ? { ...l, status: "archived" } : l,
    ),
    swaps: state.swaps.map((s) =>
      s.status === "pending" && (s.wantedId === id || s.offeredId === id)
        ? { ...s, status: "cancelled" }
        : s,
    ),
  };
}
