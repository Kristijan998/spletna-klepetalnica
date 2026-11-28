import React, { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { ClassicDialog } from "@/components/chat/ClassicLayout";

const AVATAR_COLORS = [
  "#8b5cf6", "#6366f1", "#ec4899", "#f59e0b", "#10b981",
  "#3b82f6", "#ef4444", "#14b8a6", "#f97316", "#a855f7"
];

const NAME_MAX = 50;
const DESC_MAX = 200;

function getRandomColor() {
  return AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)];
}

function groupCountLabel(n, sl) {
  if (!sl) return `${n} ${n === 1 ? "group" : "groups"}`;
  const mod100 = n % 100;
  if (mod100 === 1) return `${n} skupina`;
  if (mod100 === 2) return `${n} skupini`;
  if (mod100 === 3 || mod100 === 4) return `${n} skupine`;
  return `${n} skupin`;
}

export default function GroupList({ groups, myProfile, onlineUsers, unreadByGroupId = {}, onCreateGroup, onJoinGroup, onOpenGroup, onDeleteGroup, language = "sl" }) {
  const sl = language !== "en";
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ name: "", description: "" });
  const [creating, setCreating] = useState(false);
  const [selectedId, setSelectedId] = useState(null);

  const openOrJoin = (group) => {
    if (group.member_ids?.includes(myProfile.id)) onOpenGroup(group);
    else onJoinGroup(group);
  };

  const closeCreate = () => {
    setShowCreate(false);
    setForm({ name: "", description: "" });
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (creating) return;
    if (!form.name.trim()) {
      toast.error(sl ? "Vnesi ime skupine" : "Enter group name");
      return;
    }
    setCreating(true);
    try {
      await onCreateGroup({ ...form, avatar_color: getRandomColor() });
      closeCreate();
    } catch (error) {
      console.error("Group create error:", error);
      toast.error(sl ? "Napaka pri ustvarjanju skupine" : "Error creating group");
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <div className="k-phead">
        <b>{sl ? "Skupine" : "Groups"}</b>
        <span className="k-meta">· {groupCountLabel(groups.length, sl)}{groups.length > 0 ? ` · ${sl ? "dvoklik odpre skupino" : "double-click opens a group"}` : ""}</span>
        <span className="k-acts">
          <button type="button" className="k-tb" onClick={() => setShowCreate(true)}>
            <Plus aria-hidden="true" />
            {sl ? "Nova skupina" : "New group"}
          </button>
        </span>
      </div>

      <div className="k-gwrap chat-scroll">
        {groups.length === 0 ? (
          <p className="k-empty-msg">
            {sl ? "Še ni skupin – ustvari prvo z gumbom »Nova skupina«." : "No groups yet – create the first one with “New group”."}
          </p>
        ) : (
          <table className="k-grid">
            <thead>
              <tr>
                <th scope="col">{sl ? "Ime" : "Name"}</th>
                <th scope="col" className="k-hide-sm">{sl ? "Opis" : "Description"}</th>
                <th scope="col" className="k-num">{sl ? "Članov" : "Members"}</th>
                <th scope="col" className="k-num">{sl ? "Aktivnih" : "Active"}</th>
                <th scope="col" className="k-hide-sm">{sl ? "Ustvaril" : "Created by"}</th>
                <th scope="col"><span className="sr-only">{sl ? "Dejanja" : "Actions"}</span></th>
              </tr>
            </thead>
            <tbody>
              {groups.map((group) => {
                const isMember = group.member_ids?.includes(myProfile.id);
                const isCreator = group.creator_profile_id === myProfile.id;
                const activeInGroup = (group.member_ids || []).filter(
                  (memberId) => memberId === myProfile.id || onlineUsers.some((u) => u.id === memberId)
                ).length;
                const unread = unreadByGroupId[group.id] || 0;
                return (
                  <tr
                    key={group.id}
                    className={selectedId === group.id ? "k-sel" : ""}
                    onClick={() => setSelectedId(group.id)}
                    onDoubleClick={() => openOrJoin(group)}
                  >
                    <td>
                      <span className="k-gname">
                        <span className="k-gico" style={{ background: group.avatar_color || "#8b5cf6" }} aria-hidden="true">
                          {String(group.name || "?").charAt(0).toLocaleUpperCase("sl")}
                        </span>
                        <span className="k-ell">{group.name}</span>
                        {unread > 0 && (
                          <span className="k-unread" title={sl ? "Neprebrana sporočila" : "Unread messages"}>
                            {unread > 9 ? "9+" : unread}
                          </span>
                        )}
                      </span>
                    </td>
                    <td className="k-gdesc k-hide-sm" title={group.description || undefined}>{group.description || "—"}</td>
                    <td className="k-num">{group.member_count || 0}</td>
                    <td className="k-num k-on">{activeInGroup}</td>
                    <td className="k-hide-sm">{group.creator_name || "—"}</td>
                    <td className="k-act">
                      <button
                        type="button"
                        className={`k-btn${isMember ? " k-pri" : ""}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          openOrJoin(group);
                        }}
                      >
                        {isMember ? (sl ? "Odpri" : "Open") : (sl ? "Pridruži se" : "Join")}
                      </button>
                      {isCreator && (
                        <button
                          type="button"
                          className="k-tb k-danger"
                          title={sl ? "Izbriši skupino" : "Delete group"}
                          aria-label={`${sl ? "Izbriši skupino" : "Delete group"} ${group.name}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteGroup(group.id);
                          }}
                        >
                          <Trash2 aria-hidden="true" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <div className="k-desc">
        <span className="k-info" aria-hidden="true">i</span>
        <span>
          {sl
            ? "Klik izbere skupino, dvoklik jo odpre. Skupina brez aktivnih članov se po 3 minutah izbriše."
            : "Click selects a group, double-click opens it. Groups with no active members are deleted after 3 minutes."}
        </span>
      </div>

      <ClassicDialog
        open={showCreate}
        onOpenChange={(open) => (open ? setShowCreate(true) : closeCreate())}
        title={sl ? "Nova skupina" : "New group"}
        footer={
          <>
            <button type="button" className="k-btn" onClick={closeCreate}>{sl ? "Prekliči" : "Cancel"}</button>
            <button type="submit" form="k-new-group" className="k-btn k-pri" disabled={creating || !form.name.trim()}>
              {sl ? "Ustvari" : "Create"}
            </button>
          </>
        }
      >
        <form id="k-new-group" onSubmit={handleCreate} style={{ display: "contents" }}>
          <div className="k-field">
            <label htmlFor="k-group-name">{sl ? "Ime skupine" : "Group name"}</label>
            <input
              id="k-group-name"
              className="k-inp"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              maxLength={NAME_MAX}
              autoFocus
            />
          </div>
          <div className="k-field">
            <label htmlFor="k-group-desc">{sl ? "Opis (neobvezno)" : "Description (optional)"}</label>
            <textarea
              id="k-group-desc"
              className="k-inp"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={DESC_MAX}
            />
            <span className="k-cc">{form.description.length} / {DESC_MAX}</span>
          </div>
        </form>
      </ClassicDialog>
    </>
  );
}
