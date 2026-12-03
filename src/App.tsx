import {
  useState,
  type Dispatch,
  type SetStateAction,
  type FormEvent,
} from "react";
import {
  Icon,
  Modal,
  Button,
  Badge,
  Empty,
  Heading,
  Stat,
  Field,
  SearchBox,
  Avatar,
  Toast,
  Pagination,
  useRoute,
  useStore,
  uid,
  day,
  formatDate,
  go,
  formValues,
  exportJson,
} from "./ui";
import {
  seed,
  categories,
  requestSwap,
  transitionSwap,
  archiveListing,
  type State,
  type Listing,
  type Swap,
} from "./domain";

type Props = {
  state: State;
  update: Dispatch<SetStateAction<State>>;
  notify: (text: string) => void;
};
const person = (s: State, id: string) => s.people.find((p) => p.id === id)!;
const listing = (s: State, id: string) => s.listings.find((l) => l.id === id)!;
const imageFor = (item: Listing) =>
  item.image.startsWith("data:image/")
    ? item.image
    : `./images/${item.image}.svg`;
const itemIcon = (category: string) =>
  ({
    Books: "books",
    Electronics: "electronics",
    Furniture: "furniture",
    "Home & living": "home",
    Bikes: "bike",
  })[category] || "package";
const involved = (s: State, swap: Swap) =>
  swap.requesterId === s.currentId ||
  listing(s, swap.wantedId).ownerId === s.currentId;

function ListingCard({
  item,
  state,
  onOpen,
  onSave,
}: {
  item: Listing;
  state: State;
  onOpen: () => void;
  onSave: () => void;
}) {
  const owner = person(state, item.ownerId);
  const saved = (state.saved[state.currentId] || []).includes(item.id);
  return (
    <article className="product-card">
      <div className="product-image">
        <button
          className="product-open"
          onClick={onOpen}
          aria-label={"View " + item.title}
        >
          <img src={imageFor(item)} alt={item.title} />
        </button>
        <span className="condition-pill">{item.condition}</span>
        <button
          className={"save-item " + (saved ? "saved" : "")}
          aria-label={(saved ? "Unsave " : "Save ") + item.title}
          onClick={onSave}
        >
          <Icon name="heart" size={17} />
        </button>
        {item.status !== "available" && (
          <span className="status-ribbon">{item.status}</span>
        )}
      </div>
      <div className="product-body">
        <span className="product-category">{item.category}</span>
        <button className="product-title" onClick={onOpen}>
          <h3>{item.title}</h3>
        </button>
        <p className="location">
          <Icon name="campus" size={13} />
          {owner.campus}
          <span>·</span>
          {formatDate(item.created)}
        </p>
        <div className="swap-for">
          <Icon name="swap" size={14} />
          <span>Open to: {item.lookingFor}</span>
        </div>
        <div className="product-footer">
          <div className="flex">
            <Avatar name={owner.name} size="small" />
            <span>{owner.name.split(" ")[0]}</span>
          </div>
          <button className="text-link" onClick={onOpen}>
            {item.ownerId === state.currentId ? "View listing" : "Let’s swap"}
          </button>
        </div>
      </div>
    </article>
  );
}

function ListingEditor({
  item,
  state,
  onClose,
  onSave,
}: {
  item?: Listing;
  state: State;
  onClose: () => void;
  onSave: (item: Listing) => void;
}) {
  const [image, setImage] = useState(item?.image || "books");
  const [error, setError] = useState("");
  const submit = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    onSave({
      id: item?.id || uid(),
      ownerId: state.currentId,
      title: String(f.get("title")).trim(),
      category: String(f.get("category")),
      condition: String(f.get("condition")),
      description: String(f.get("description")).trim(),
      lookingFor: String(f.get("lookingFor")).trim(),
      image,
      created: item?.created || day(),
      status: item?.status || "available",
    });
  };
  return (
    <Modal
      title={
        item ? "Give your listing an update" : "Give something a second chapter"
      }
      onClose={onClose}
      wide
    >
      <form onSubmit={submit}>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        <div className="listing-editor-grid">
          <div>
            <div className="editor-photo">
              <img
                src={
                  image.startsWith("data:") ? image : `./images/${image}.svg`
                }
                alt="Listing image preview"
              />
            </div>
            <Field
              label="Add a photo"
              hint="Optional · JPG, PNG, or WebP · Up to 1 MB"
            >
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  if (
                    !["image/png", "image/jpeg", "image/webp"].includes(
                      file.type,
                    ) ||
                    file.size > 1024 * 1024
                  ) {
                    setError(
                      "Choose a JPG, PNG, or WebP image smaller than 1 MB.",
                    );
                    return;
                  }
                  const reader = new FileReader();
                  reader.onload = () => {
                    setImage(String(reader.result));
                    setError("");
                  };
                  reader.readAsDataURL(file);
                }}
              />
            </Field>
            <Field label="Or use an illustration">
              <select
                value={image.startsWith("data:") ? "uploaded" : image}
                onChange={(e) => {
                  if (e.target.value !== "uploaded") setImage(e.target.value);
                }}
              >
                {image.startsWith("data:") && (
                  <option value="uploaded">Your uploaded photo</option>
                )}
                {[
                  "books",
                  "lamp",
                  "chair",
                  "headphones",
                  "monitor",
                  "bike",
                  "plant",
                  "bag",
                ].map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </Field>
          </div>
          <div>
            <Field label="Item title">
              <input
                name="title"
                defaultValue={item?.title}
                placeholder="What are you ready to pass on?"
                required
                maxLength={100}
              />
            </Field>
            <div className="form-row">
              <Field label="Category">
                <select name="category" defaultValue={item?.category}>
                  {categories.slice(1).map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Condition">
                <select name="condition" defaultValue={item?.condition}>
                  {["Like new", "Good", "Fair"].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Field label="Tell the next owner about it">
              <textarea
                name="description"
                defaultValue={item?.description}
                required
                minLength={20}
                maxLength={1500}
              />
            </Field>
            <Field label="What would you like in return?">
              <input
                name="lookingFor"
                defaultValue={item?.lookingFor}
                required
                maxLength={150}
                placeholder="A book, a lamp, or surprise me"
              />
            </Field>
            <div className="notice">
              Your campus is {person(state, state.currentId).campus}. Arrange a
              public campus meeting and inspect the items before confirming a
              handover.
            </div>
          </div>
        </div>
        <div className="form-actions">
          <Button secondary onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            {item ? "Save changes" : "Post my listing"}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

function ListingDetail({
  item,
  state,
  update,
  notify,
  onClose,
  onEdit,
}: { item: Listing; onClose: () => void; onEdit: () => void } & Props) {
  const owner = person(state, item.ownerId);
  const own = item.ownerId === state.currentId;
  const [request, setRequest] = useState(false);
  const [error, setError] = useState("");
  const available = state.listings.filter(
    (l) => l.ownerId === state.currentId && l.status === "available",
  );
  const send = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    try {
      const id = uid();
      const next = requestSwap(
        state,
        item.id,
        String(f.get("offeredId")),
        String(f.get("note")),
        id,
        day(),
      );
      next.messages.push({
        id: uid(),
        swapId: id,
        senderId: state.currentId,
        text: String(f.get("note")).trim(),
        date: new Date().toISOString(),
      });
      update(next);
      onClose();
      go("/swaps");
      notify("Your swap request is ready for the other student.");
    } catch (error) {
      setError((error as Error).message);
    }
  };
  return (
    <Modal
      title={request ? "Make a thoughtful offer" : item.title}
      onClose={onClose}
      wide
    >
      {request ? (
        <form onSubmit={send}>
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div className="notice" style={{ marginBottom: 20 }}>
            You’re requesting {item.title} from {owner.name.split(" ")[0]}.
          </div>
          <Field label="Offer one of your available items">
            <select name="offeredId" required>
              <option value="">Choose an item to offer</option>
              {available.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.title}
                </option>
              ))}
            </select>
          </Field>
          {!available.length && (
            <p className="small muted">
              Add an available item to My listings before making a swap request.
            </p>
          )}
          <Field label="A message for the other student">
            <textarea
              name="note"
              required
              minLength={10}
              maxLength={1000}
              placeholder="Introduce your item and suggest a convenient campus meeting."
            />
          </Field>
          <div className="form-actions">
            <Button secondary onClick={() => setRequest(false)}>
              Back to listing
            </Button>
            <Button type="submit" disabled={!available.length}>
              Send swap request
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="detail-grid">
            <img
              className="detail-product"
              src={imageFor(item)}
              alt={item.title}
            />
            <div>
              <div className="flex-wrap" style={{ marginBottom: 18 }}>
                <Badge tone="green">{item.condition}</Badge>
                <Badge>{item.category}</Badge>
                <Badge>{item.status}</Badge>
              </div>
              <h3>About this item</h3>
              <p className="detail-copy">{item.description}</p>
              <div className="looking-box">
                <Icon name="swap" />
                <div>
                  <strong>Hoping to swap for</strong>
                  <p>{item.lookingFor}</p>
                </div>
              </div>
              <div className="flex" style={{ marginTop: 22 }}>
                <Avatar name={owner.name} />
                <div>
                  <strong className="small">{owner.name}</strong>
                  <p className="small muted" style={{ margin: 0 }}>
                    {owner.campus} · Campus community
                  </p>
                </div>
              </div>
            </div>
          </div>
          <div className="form-actions">
            {own ? (
              <Button
                icon="edit"
                disabled={item.status !== "available"}
                onClick={onEdit}
              >
                Edit my listing
              </Button>
            ) : (
              <Button
                icon="swap"
                disabled={
                  item.status !== "available" ||
                  state.swaps.some(
                    (s) =>
                      s.requesterId === state.currentId &&
                      s.wantedId === item.id &&
                      ["pending", "accepted"].includes(s.status),
                  )
                }
                onClick={() => setRequest(true)}
              >
                {state.swaps.some(
                  (s) =>
                    s.requesterId === state.currentId &&
                    s.wantedId === item.id &&
                    ["pending", "accepted"].includes(s.status),
                )
                  ? "Request already sent"
                  : "Offer a swap"}
              </Button>
            )}
          </div>
        </>
      )}
    </Modal>
  );
}

function Browse({
  state,
  update,
  notify,
  mode = "browse",
}: Props & { mode?: "browse" | "saved" | "mine" }) {
  const route = useRoute();
  const [query, setQuery] = useState(
    new URLSearchParams(route.split("?")[1]).get("q") || "",
  );
  const [category, setCategory] = useState("All items");
  const [campus, setCampus] = useState("All campuses");
  const [condition, setCondition] = useState("Any condition");
  const [sort, setSort] = useState("Newest first");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Listing | null>(null);
  const [editing, setEditing] = useState<Listing | false | null>(
    new URLSearchParams(route.split("?")[1]).has("new") ? false : null,
  );
  const [archive, setArchive] = useState<Listing | null>(null);
  const saved = state.saved[state.currentId] || [];
  const items = state.listings
    .filter(
      (l) =>
        (mode === "mine"
          ? l.ownerId === state.currentId
          : mode === "saved"
            ? saved.includes(l.id)
            : l.status === "available" && l.ownerId !== state.currentId) &&
        (category === "All items" || l.category === category) &&
        (campus === "All campuses" ||
          person(state, l.ownerId).campus === campus) &&
        (condition === "Any condition" || l.condition === condition) &&
        (l.title + " " + l.description + " " + l.category)
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === "Title A–Z"
        ? a.title.localeCompare(b.title)
        : sort === "Oldest first"
          ? a.created.localeCompare(b.created)
          : b.created.localeCompare(a.created),
    );
  const toggleSave = (id: string) =>
    update((s) => ({
      ...s,
      saved: {
        ...s.saved,
        [s.currentId]: (s.saved[s.currentId] || []).includes(id)
          ? (s.saved[s.currentId] || []).filter((x) => x !== id)
          : [...(s.saved[s.currentId] || []), id],
      },
    }));
  const save = (item: Listing) => {
    update((s) => ({
      ...s,
      listings: s.listings.some((l) => l.id === item.id)
        ? s.listings.map((l) => (l.id === item.id ? item : l))
        : [item, ...s.listings],
    }));
    setEditing(null);
    notify("Your listing has been saved.");
  };
  return (
    <>
      <Heading
        eyebrow={
          mode === "browse"
            ? "LESS WASTE. MORE POSSIBILITY."
            : mode === "saved"
              ? "GOOD FINDS, KEPT CLOSE"
              : "YOUR THINGS, THEIR NEXT CHAPTER"
        }
        title={
          mode === "browse"
            ? "Good things deserve another chapter."
            : mode === "saved"
              ? "A few things you’re eyeing."
              : "Your little corner of the swap."
        }
        description={
          mode === "browse"
            ? "Find what you need. Share what you don’t. Make your campus a little more circular."
            : mode === "saved"
              ? "Your saved finds, ready when you are."
              : "Manage your items and keep their details up to date."
        }
        actions={
          <Button icon="plus" onClick={() => setEditing(false)}>
            List an item
          </Button>
        }
      />
      {mode === "browse" && (
        <section className="market-hero">
          <div>
            <Badge tone="dark">YOUR CAMPUS. YOUR COMMUNITY.</Badge>
            <h2>
              A useful thing.
              <br />A fresh beginning.
            </h2>
            <p>
              Books, a desk lamp, a bike for the semester.
              <br />
              The next good find might be just around campus.
            </p>
            <button
              className="hero-link"
              onClick={() => {
                setCategory("All items");
                setQuery("");
                setCampus(person(state, state.currentId).campus);
                setPage(1);
              }}
            >
              Explore your campus
            </button>
          </div>
          <img
            src="./images/community.svg"
            alt="Illustration of books, a plant, and a lamp finding a new home"
          />
          <div className="hero-note">
            <Icon name="leaf" size={14} />
            <span>A little swap can go a long way.</span>
          </div>
        </section>
      )}
      {mode === "mine" && (
        <div
          className="stats"
          style={{ gridTemplateColumns: "repeat(3,minmax(0,1fr))" }}
        >
          <Stat
            label="Your listings"
            value={
              state.listings.filter((l) => l.ownerId === state.currentId).length
            }
            detail="A little room for something new"
            icon="package"
          />
          <Stat
            label="Available to swap"
            value={
              state.listings.filter(
                (l) =>
                  l.ownerId === state.currentId && l.status === "available",
              ).length
            }
            detail="Ready for the next owner"
            icon="swap"
            tone="orange"
          />
          <Stat
            label="Passed on"
            value={
              state.listings.filter(
                (l) => l.ownerId === state.currentId && l.status === "swapped",
              ).length
            }
            detail="Good things kept in use"
            icon="leaf"
            tone="purple"
          />
        </div>
      )}
      <div className="category-tabs">
        {categories.map((c) => (
          <button
            key={c}
            className={category === c ? "active" : ""}
            onClick={() => {
              setCategory(c);
              setPage(1);
            }}
          >
            <Icon name={c === "All items" ? "grid" : itemIcon(c)} size={17} />
            {c}
          </button>
        ))}
      </div>
      <div className="toolbar">
        <div className="toolbar-left">
          <SearchBox
            value={query}
            onChange={(s) => {
              setQuery(s);
              setPage(1);
            }}
            placeholder="Find your next good thing"
          />
          <select
            aria-label="Filter by campus"
            className="compact-select"
            value={campus}
            onChange={(e) => {
              setCampus(e.target.value);
              setPage(1);
            }}
          >
            {["All campuses", "NJIT", "Rutgers"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select
            aria-label="Filter by condition"
            className="compact-select"
            value={condition}
            onChange={(e) => {
              setCondition(e.target.value);
              setPage(1);
            }}
          >
            {["Any condition", "Like new", "Good", "Fair"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <select
          aria-label="Sort items"
          className="compact-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          {["Newest first", "Oldest first", "Title A–Z"].map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>
      <div className="section-head">
        <h2>
          {mode === "mine"
            ? "Your listings"
            : mode === "saved"
              ? "Saved for later"
              : "Fresh finds around campus"}
        </h2>
        <span className="small muted">{items.length} items</span>
      </div>
      <div className="product-grid">
        {items.slice((page - 1) * 8, page * 8).map((item) => (
          <div key={item.id}>
            <ListingCard
              item={item}
              state={state}
              onOpen={() => setSelected(item)}
              onSave={() => toggleSave(item.id)}
            />
            {mode === "mine" && item.status === "available" && (
              <div className="owner-actions">
                <button className="text-link" onClick={() => setEditing(item)}>
                  Edit listing
                </button>
                <button
                  className="text-link muted"
                  onClick={() => setArchive(item)}
                >
                  Archive
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
      {!items.length && (
        <Empty
          title={
            mode === "saved"
              ? "A good find will catch your eye."
              : "No items in this view yet."
          }
          detail="Try another category or search, or share an item of your own."
          action={
            <Button
              secondary
              onClick={() => {
                setQuery("");
                setCategory("All items");
                setCampus("All campuses");
                setCondition("Any condition");
                setPage(1);
              }}
            >
              Clear filters
            </Button>
          }
        />
      )}
      <Pagination page={page} total={items.length} onChange={setPage} />
      {selected && (
        <ListingDetail
          item={state.listings.find((l) => l.id === selected.id) || selected}
          state={state}
          update={update}
          notify={notify}
          onClose={() => setSelected(null)}
          onEdit={() => {
            setEditing(selected);
            setSelected(null);
          }}
        />
      )}
      {editing !== null && (
        <ListingEditor
          state={state}
          item={editing || undefined}
          onClose={() => setEditing(null)}
          onSave={save}
        />
      )}{" "}
      {archive && (
        <Modal title="Archive this listing?" onClose={() => setArchive(null)}>
          <p className="small muted">
            It will leave the browse page and any pending requests involving it
            will be cancelled. You can still see the archived item in My
            listings.
          </p>
          <div className="form-actions">
            <Button secondary onClick={() => setArchive(null)}>
              Keep listing
            </Button>
            <Button
              onClick={() => {
                try {
                  update((s) => archiveListing(s, archive.id));
                  setArchive(null);
                  notify("Listing archived.");
                } catch (error) {
                  notify((error as Error).message);
                }
              }}
            >
              Archive listing
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

function Swaps({ state, update, notify }: Props) {
  const [tab, setTab] = useState("Incoming");
  const [status, setStatus] = useState("All statuses");
  const mine = state.swaps.filter((s) => involved(state, s));
  const requests = mine.filter(
    (s) =>
      (tab === "All requests" ||
        (tab === "Incoming"
          ? listing(state, s.wantedId).ownerId === state.currentId
          : s.requesterId === state.currentId)) &&
      (status === "All statuses" || s.status === status),
  );
  const act = (
    swap: Swap,
    action: "accept" | "decline" | "cancel" | "complete",
  ) => {
    try {
      const next = transitionSwap(state, swap.id, action);
      update(next);
      notify(
        action === "complete"
          ? "Your handover confirmation is recorded. Both students must confirm."
          : "Swap request updated.",
      );
    } catch (error) {
      notify((error as Error).message);
    }
  };
  return (
    <>
      <Heading
        eyebrow="A LITTLE GIVE. A LITTLE GET."
        title="Your swaps, taking shape."
        description="Thoughtful offers, clear next steps, and things put to good use."
      />
      <div className="stats">
        <Stat
          label="Pending requests"
          value={mine.filter((s) => s.status === "pending").length}
          detail="A conversation waiting to happen"
          icon="swap"
        />
        <Stat
          label="Agreed swaps"
          value={mine.filter((s) => s.status === "accepted").length}
          detail="Ready to arrange a handover"
          icon="success"
          tone="blue"
        />
        <Stat
          label="Completed swaps"
          value={mine.filter((s) => s.status === "completed").length}
          detail="Confirmed by both students"
          icon="leaf"
          tone="purple"
        />
        <Stat
          label="Your available items"
          value={
            state.listings.filter(
              (l) => l.ownerId === state.currentId && l.status === "available",
            ).length
          }
          detail="Something someone else could use"
          icon="package"
          tone="orange"
        />
      </div>
      <div className="toolbar">
        <div className="tabs" style={{ margin: 0 }}>
          {["Incoming", "Outgoing", "All requests"].map((t) => (
            <button
              key={t}
              className={tab === t ? "active" : ""}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
        <select
          aria-label="Filter swap status"
          className="compact-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          {[
            "All statuses",
            "pending",
            "accepted",
            "completed",
            "declined",
            "cancelled",
          ].map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="stack">
        {requests.map((s) => {
          const wanted = listing(state, s.wantedId),
            offered = listing(state, s.offeredId),
            incoming = wanted.ownerId === state.currentId,
            other = person(state, incoming ? s.requesterId : wanted.ownerId);
          return (
            <article className="panel swap-card" key={s.id}>
              <div className="section-head">
                <div className="flex">
                  <Avatar name={other.name} />
                  <div>
                    <h3 style={{ marginBottom: 3 }}>{other.name}</h3>
                    <span className="small muted">
                      {incoming
                        ? "Would like to swap with you"
                        : "Your request"}{" "}
                      · {formatDate(s.created)}
                    </span>
                  </div>
                </div>
                <Badge
                  tone={
                    s.status === "accepted"
                      ? "blue"
                      : s.status === "completed"
                      ? "green"
                      : s.status === "pending"
                        ? "orange"
                        : s.status === "declined"
                          ? "red"
                          : "neutral"
                  }
                >
                  {s.status}
                </Badge>
              </div>
              <div className="swap-items">
                <div>
                  <img src={imageFor(offered)} alt={offered.title} />
                  <div>
                    <small>{incoming ? "They offer" : "You offer"}</small>
                    <h3>{offered.title}</h3>
                  </div>
                </div>
                <span className="swap-center">
                  <Icon name="swap" size={24} />
                </span>
                <div>
                  <img src={imageFor(wanted)} alt={wanted.title} />
                  <div>
                    <small>{incoming ? "Your item" : "Their item"}</small>
                    <h3>{wanted.title}</h3>
                  </div>
                </div>
              </div>
              <p className="swap-note">“{s.note}”</p>
              {s.status === "accepted" && (
                <div className="notice">
                  Arrange a public handover in Messages. {s.completedBy.length}{" "}
                  of 2 students have confirmed the exchange.
                </div>
              )}
              <div className="action-row">
                <Button
                  secondary
                  icon="messages"
                  onClick={() => go("/messages?thread=" + s.id)}
                >
                  Open conversation
                </Button>
                <div className="flex-wrap">
                  {s.status === "pending" && incoming && (
                    <>
                      <Button secondary onClick={() => act(s, "decline")}>
                        Decline
                      </Button>
                      <Button icon="check" onClick={() => act(s, "accept")}>
                        Accept swap
                      </Button>
                    </>
                  )}
                  {s.status === "pending" && !incoming && (
                    <Button secondary onClick={() => act(s, "cancel")}>
                      Cancel request
                    </Button>
                  )}
                  {s.status === "accepted" && (
                    <>
                      <Button secondary onClick={() => act(s, "cancel")}>
                        Cancel swap
                      </Button>
                      <Button
                        disabled={s.completedBy.includes(state.currentId)}
                        onClick={() => act(s, "complete")}
                      >
                        {s.completedBy.includes(state.currentId)
                          ? "Your handover confirmed"
                          : "Confirm handover"}
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </article>
          );
        })}
        {!requests.length && (
          <Empty
            title="Your next good swap starts here."
            detail="Find an item you like, offer something of your own, and start the conversation."
            action={
              <Button onClick={() => go("/browse")}>Browse campus finds</Button>
            }
          />
        )}
      </div>
    </>
  );
}

function Messages({ state, update, notify }: Props) {
  const route = useRoute();
  const swaps = state.swaps.filter((s) => involved(state, s));
  const [thread, setThread] = useState(
    new URLSearchParams(route.split("?")[1]).get("thread") || swaps[0]?.id,
  );
  const [text, setText] = useState("");
  const active = swaps.find((s) => s.id === thread) || swaps[0];
  const peer = (s: Swap) =>
    person(
      state,
      s.requesterId === state.currentId
        ? listing(state, s.wantedId).ownerId
        : s.requesterId,
    );
  const send = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!active || !text.trim()) return;
    update((s) => ({
      ...s,
      messages: [
        ...s.messages,
        {
          id: uid(),
          swapId: active.id,
          senderId: s.currentId,
          text: text.trim(),
          date: new Date().toISOString(),
        },
      ],
    }));
    setText("");
    notify("Message saved in this conversation.");
  };
  return (
    <>
      <Heading
        eyebrow="IT STARTS WITH A HELLO"
        title="Good swaps need good conversations."
        description="Ask a question, share a detail, or agree on a campus meeting."
      />
      <section className="panel message-layout">
        <aside className="thread-list">
          <h2>Your conversations</h2>
          {swaps.map((s) => (
            <button
              key={s.id}
              className={
                "thread-button " + (active?.id === s.id ? "active" : "")
              }
              onClick={() => {
                setThread(s.id);
                setText("");
              }}
            >
              <Avatar name={peer(s).name} />
              <div>
                <strong>{peer(s).name}</strong>
                <small>{listing(state, s.wantedId).title}</small>
              </div>
            </button>
          ))}
        </aside>
        {active ? (
          <div className="chat">
            <div className="chat-head">
              <strong>{peer(active).name}</strong>
              <p>
                {listing(state, active.wantedId).title} ·{" "}
                {listing(state, active.offeredId).title}
              </p>
            </div>
            <div className="chat-log">
              {state.messages
                .filter((m) => m.swapId === active.id)
                .map((m) => (
                  <div
                    className={
                      "bubble " + (m.senderId === state.currentId ? "mine" : "")
                    }
                    key={m.id}
                  >
                    {m.text}
                    <small>
                      {m.senderId === state.currentId
                        ? "You"
                        : person(state, m.senderId).name}{" "}
                      ·{" "}
                      {formatDate(m.date, {
                        month: "short",
                        day: "numeric",
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </small>
                  </div>
                ))}
              {!state.messages.some((m) => m.swapId === active.id) && (
                <Empty
                  title="Say hello."
                  detail="A quick introduction is a good place to start."
                />
              )}
            </div>
            <form className="chat-compose" onSubmit={send}>
              <input
                aria-label="Your message"
                placeholder="A friendly message goes a long way…"
                required
                maxLength={2000}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <Button type="submit" icon="send" disabled={!text.trim()}>
                Send
              </Button>
            </form>
          </div>
        ) : (
          <Empty
            title="Your conversations will live here."
            detail="Send or receive a swap request to begin a conversation."
          />
        )}
      </section>
      <p className="privacy-note">
        This frontend demo stores messages in your browser. It does not contact
        real students.
      </p>
    </>
  );
}

function Profile({ state, update, notify }: Props) {
  const me = person(state, state.currentId);
  const [reset, setReset] = useState(false);
  const submit = (event: FormEvent<HTMLFormElement>) => {
    const f = formValues(event);
    update((s) => ({
      ...s,
      people: s.people.map((p) =>
        p.id === s.currentId
          ? {
              ...p,
              name: String(f.get("name")).trim(),
              email: String(f.get("email")).trim(),
              campus: String(f.get("campus")),
              bio: String(f.get("bio")).trim(),
            }
          : p,
      ),
    }));
    notify("Your campus profile is up to date.");
  };
  return (
    <>
      <Heading
        eyebrow="PART OF A SMALLER, KINDER CIRCLE"
        title="Your campus profile."
        description="A little introduction helps a good swap feel more personal."
      />
      <div className="grid-main">
        <section className="panel">
          <div className="profile-header">
            <Avatar name={me.name} size="large" />
            <div>
              <h2>{me.name}</h2>
              <p>{me.campus} · Campus community</p>
            </div>
          </div>
          <form onSubmit={submit} key={me.id}>
            <div className="form-row">
              <Field label="Your name">
                <input
                  name="name"
                  defaultValue={me.name}
                  required
                  maxLength={80}
                />
              </Field>
              <Field label="Email">
                <input
                  name="email"
                  defaultValue={me.email}
                  type="email"
                  required
                  maxLength={100}
                />
              </Field>
            </div>
            <Field label="Campus">
              <select name="campus" defaultValue={me.campus}>
                <option>NJIT</option>
                <option>Rutgers</option>
              </select>
            </Field>
            <Field label="A little about you">
              <textarea name="bio" defaultValue={me.bio} maxLength={500} />
            </Field>
            <div className="form-actions">
              <Button type="submit">Save my profile</Button>
            </div>
          </form>
        </section>
        <div className="stack">
          <section className="panel">
            <h2>Keep your own copy</h2>
            <p className="small muted">
              Your listings, swaps, and messages are saved locally in this
              browser.
            </p>
            <Button
              secondary
              icon="download"
              onClick={() => exportJson("swapsmart-workspace.json", state)}
            >
              Export workspace
            </Button>
          </section>
          <section className="panel">
            <h2>Start fresh</h2>
            <p className="small muted">
              Bring back the fictional campus examples. This replaces your local
              edits.
            </p>
            <Button secondary onClick={() => setReset(true)}>
              Restore sample data
            </Button>
          </section>
          <div className="notice">
            Campus membership is sample profile data in this demo. Student
            identity verification and real-time messaging need a backend
            service.
          </div>
        </div>
      </div>
      {reset && (
        <Modal
          title="Restore the original campus demo?"
          onClose={() => setReset(false)}
        >
          <p className="small muted">
            Export your workspace first if you want to keep your changes.
          </p>
          <div className="form-actions">
            <Button secondary onClick={() => setReset(false)}>
              Keep my changes
            </Button>
            <Button
              danger
              onClick={() => {
                update(seed());
                setReset(false);
                go("/browse");
                notify("Sample campus restored.");
              }}
            >
              Restore sample data
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default function App() {
  const [state, update, storageError] = useStore<State>(
    "swapsmart.frontend.v1",
    seed,
  );
  const route = useRoute();
  const path =
    route.split("?")[0] === "/overview" ? "/browse" : route.split("?")[0];
  const [mobile, setMobile] = useState(false);
  const [toast, setToast] = useState("");
  const [notifications, setNotifications] = useState(false);
  const me = person(state, state.currentId);
  const incoming = state.swaps.filter(
    (s) =>
      s.status === "pending" &&
      listing(state, s.wantedId).ownerId === state.currentId,
  ).length;
  const saved = (state.saved[state.currentId] || []).length;
  const nav = [
    { path: "/browse", label: "Discover", icon: "grid" },
    { path: "/listings", label: "My listings", icon: "package" },
    { path: "/swaps", label: "Swap requests", icon: "swap" },
    { path: "/messages", label: "Messages", icon: "messages" },
    { path: "/saved", label: "Saved finds", icon: "heart" },
    { path: "/profile", label: "My profile", icon: "profile" },
  ];
  const props = { state, update, notify: setToast };
  let page;
  if (path === "/browse") page = <Browse key={route} {...props} />;
  else if (path === "/listings")
    page = <Browse key={route} mode="mine" {...props} />;
  else if (path === "/saved")
    page = <Browse key={route} mode="saved" {...props} />;
  else if (path === "/swaps") page = <Swaps {...props} />;
  else if (path === "/messages") page = <Messages key={route} {...props} />;
  else if (path === "/profile") page = <Profile {...props} />;
  else
    page = (
      <Empty
        title="Let’s find your way back."
        detail="There are more good things waiting around campus."
        action={
          <Button onClick={() => go("/browse")}>Discover campus finds</Button>
        }
      />
    );
  return (
    <div className="app swapsmart">
      <div
        className={"overlay " + (mobile ? "open" : "")}
        onClick={() => setMobile(false)}
      />
      <aside className={"sidebar " + (mobile ? "open" : "")}>
        <a href="#/browse" className="brand">
          <span className="swap-brand-mark">
            <Icon name="swap" size={24} />
          </span>
          swap<span className="brand-light">smart</span>
          <span className="brand-period">.</span>
        </a>
        <div className="workspace-switch">
          <span className="campus-icon">
            <Icon name="campus" size={19} />
          </span>
          <div>
            <strong>{me.campus} community</strong>
            <small>Good things, closer to home</small>
          </div>
        </div>
        <p className="nav-label">YOUR CAMPUS CIRCLE</p>
        <nav className="nav-links">
          {nav.map((n) => (
            <a
              key={n.path}
              href={"#" + n.path}
              className={"nav-link " + (path === n.path ? "active" : "")}
              onClick={() => setMobile(false)}
            >
              <Icon name={n.icon} />
              {n.label}
              {n.path === "/swaps" && incoming > 0 && <small>{incoming}</small>}
              {n.path === "/saved" && saved > 0 && <small>{saved}</small>}
            </a>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="side-tip">
            <Icon name="leaf" size={25} />
            <h3>Less new. More meaning.</h3>
            <p>One small swap keeps a useful thing in the story.</p>
            <button className="text-link" onClick={() => go("/listings?new=1")}>
              Share something useful
            </button>
          </div>
          <a href="#/profile" className="user-chip">
            <Avatar name={me.name} />
            <div>
              <strong>{me.name}</strong>
              <small>A little more circular.</small>
            </div>
          </a>
        </div>
      </aside>
      <div className="app-main">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button mobile-menu"
              aria-label="Open navigation"
              onClick={() => setMobile(true)}
            >
              <Icon name="menu" />
            </button>
            <Icon name="campus" size={17} />
            <strong>{me.campus}</strong>
            <span className="campus-pill">Campus community</span>
          </div>
          <div className="topbar-right">
            <label className="preview-label">
              <span>Preview as</span>
              <select
                className="compact-select"
                aria-label="Preview student"
                value={state.currentId}
                onChange={(e) => {
                  update((s) => ({ ...s, currentId: e.target.value }));
                  go("/browse");
                  setMobile(false);
                }}
              >
                {state.people.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              className="icon-button notification-button"
              aria-label="View swap notifications"
              onClick={() => setNotifications((v) => !v)}
            >
              <Icon name="bell" />
              {incoming > 0 && <span className="unread-dot" />}
            </button>
            <Avatar name={me.name} />
          </div>
        </header>
        {notifications && (
          <div className="notification-panel">
            <h2>Your campus updates</h2>
            <p>
              {incoming
                ? `${incoming} swap request${incoming === 1 ? " is" : "s are"} waiting for your reply.`
                : "You’re all caught up. Your next swap request will appear here."}
            </p>
            <Button
              secondary
              onClick={() => {
                go("/swaps");
                setNotifications(false);
              }}
            >
              View swap requests
            </Button>
          </div>
        )}
        <main className="content">
          {storageError && (
            <div className="notice warning" role="alert">
              {storageError}
            </div>
          )}
          {page}
          <footer className="page-footer">
            <span>Good for your space. A little better for the planet.</span>
            <span>
              Frontend demo · Fictional campus data · Saved in this browser
            </span>
          </footer>
        </main>
      </div>
      <Toast message={toast} onClose={() => setToast("")} />
    </div>
  );
}
