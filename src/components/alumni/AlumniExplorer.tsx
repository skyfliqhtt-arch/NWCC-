"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useEffect, useMemo, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, StyleSpecification } from "maplibre-gl";
import { Icon } from "@/components/ui/Icon";
import { cn } from "@/lib/utils";
import type { AlumniProfile } from "@/types";

type Group = { university: string; lat: number; lng: number; people: AlumniProfile[] };
type FeatureCollection = {
  type: "FeatureCollection";
  features: { type: "Feature"; geometry: { type: "Point"; coordinates: [number, number] }; properties: { university: string; count: number; names: string } }[];
};

const FALLBACK_STYLE: StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      maxzoom: 19,
      attribution: "© OpenStreetMap contributors",
    },
  },
  layers: [{ id: "osm", type: "raster", source: "osm" }],
};

const SEATTLE: [number, number] = [-122.33, 47.6];

function toGroups(list: AlumniProfile[]): Group[] {
  const map = new Map<string, Group>();
  for (const a of list) {
    if (a.university_lat === null || a.university_lng === null) continue;
    const key = `${a.university_lat},${a.university_lng}`;
    const g = map.get(key) ?? { university: a.university, lat: a.university_lat, lng: a.university_lng, people: [] };
    g.people.push(a);
    map.set(key, g);
  }
  return [...map.values()];
}

function toFeatures(groups: Group[]): FeatureCollection {
  return {
    type: "FeatureCollection",
    features: groups.map((g) => ({
      type: "Feature",
      geometry: { type: "Point", coordinates: [g.lng, g.lat] },
      properties: { university: g.university, count: g.people.length, names: JSON.stringify(g.people.map((p) => p.display_name)) },
    })),
  };
}

export function AlumniExplorer({ alumni, mapStyleUrl }: { alumni: AlumniProfile[]; mapStyleUrl: string }) {
  const [view, setView] = useState<"map" | "list">("map");
  const [query, setQuery] = useState("");
  const [year, setYear] = useState("");
  const [field, setField] = useState("");
  const [metro, setMetro] = useState("");
  const [mapError, setMapError] = useState(false);

  const years = useMemo(() => [...new Set(alumni.map((a) => a.graduation_year).filter((y): y is number => y !== null))].sort((a, b) => b - a), [alumni]);
  const fields = useMemo(() => [...new Set(alumni.map((a) => a.career_field).filter((v): v is string => !!v))].sort(), [alumni]);
  const metros = useMemo(() => [...new Set(alumni.map((a) => a.metro_area).filter((v): v is string => !!v))].sort(), [alumni]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return alumni.filter(
      (a) =>
        (!q || `${a.display_name} ${a.university} ${a.major ?? ""}`.toLowerCase().includes(q)) &&
        (!year || String(a.graduation_year) === year) &&
        (!field || a.career_field === field) &&
        (!metro || a.metro_area === metro),
    );
  }, [alumni, query, year, field, metro]);

  const groups = useMemo(() => toGroups(filtered), [filtered]);
  const sorted = useMemo(() => [...filtered].sort((a, b) => a.university.localeCompare(b.university) || a.display_name.localeCompare(b.display_name)), [filtered]);
  const filtersActive = Boolean(query || year || field || metro);

  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const groupsRef = useRef<Group[]>(groups);
  groupsRef.current = groups;

  const fit = (map: MapLibreMap, gs: Group[], animate: boolean) => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const duration = animate && !reduced ? 600 : 0;
    if (gs.length === 0) {
      map.easeTo({ center: SEATTLE, zoom: 4.5, duration });
    } else if (gs.length === 1) {
      map.easeTo({ center: [gs[0].lng, gs[0].lat], zoom: 8, duration });
    } else {
      const lngs = gs.map((g) => g.lng);
      const lats = gs.map((g) => g.lat);
      map.fitBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: 60, maxZoom: 9, duration },
      );
    }
  };

  // Create the map once when the map view is shown.
  useEffect(() => {
    if (view !== "map" || !containerRef.current || mapRef.current) return;
    let cancelled = false;
    let map: MapLibreMap | null = null;

    (async () => {
      try {
        const maplibregl = await import("maplibre-gl");
        if (cancelled || !containerRef.current) return;
        const m: MapLibreMap = new maplibregl.Map({
          container: containerRef.current,
          style: mapStyleUrl || FALLBACK_STYLE,
          center: SEATTLE,
          zoom: 4.5,
          attributionControl: { compact: true },
          cooperativeGestures: true,
        });
        map = m;
        mapRef.current = m;
        m.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");

        m.on("load", () => {
          m.addSource("alumni", {
            type: "geojson",
            data: toFeatures(groupsRef.current) as unknown as GeoJSON.FeatureCollection,
            cluster: true,
            clusterRadius: 45,
            clusterMaxZoom: 10,
          });
          m.addLayer({
            id: "clusters",
            type: "circle",
            source: "alumni",
            filter: ["has", "point_count"],
            paint: {
              "circle-color": "#14284b",
              "circle-radius": ["step", ["get", "point_count"], 16, 5, 22, 15, 28],
              "circle-stroke-width": 3,
              "circle-stroke-color": "#e6d6ab",
            },
          });
          m.addLayer({
            id: "points",
            type: "circle",
            source: "alumni",
            filter: ["!", ["has", "point_count"]],
            paint: {
              "circle-color": "#b8995a",
              "circle-radius": ["interpolate", ["linear"], ["get", "count"], 1, 8, 10, 15],
              "circle-stroke-width": 2.5,
              "circle-stroke-color": "#14284b",
            },
          });
          fit(m, groupsRef.current, false);
        });

        m.on("click", "clusters", async (e) => {
          const f = m.queryRenderedFeatures(e.point, { layers: ["clusters"] })[0];
          if (!f) return;
          const src = m.getSource("alumni") as GeoJSONSource;
          const zoom = await src.getClusterExpansionZoom(f.properties.cluster_id as number);
          m.easeTo({ center: (f.geometry as unknown as { coordinates: [number, number] }).coordinates, zoom, duration: 500 });
        });

        m.on("click", "points", (e) => {
          if (!e.features?.[0]) return;
          const f = e.features[0];
          const coords = (f.geometry as unknown as { coordinates: [number, number] }).coordinates.slice() as [number, number];
          const names: string[] = JSON.parse(String(f.properties.names));
          // Built from DOM nodes with textContent so profile text can never inject markup.
          const box = document.createElement("div");
          box.style.cssText = "font-family:inherit;color:#121a2f;padding:2px 4px;max-width:240px";
          const h = document.createElement("p");
          h.textContent = String(f.properties.university);
          h.style.cssText = "font-weight:700;margin:0 0 4px;color:#14284b";
          box.appendChild(h);
          const ul = document.createElement("ul");
          ul.style.cssText = "margin:0;padding-left:1.1rem;font-size:0.9rem";
          for (const n of names.slice(0, 8)) {
            const li = document.createElement("li");
            li.textContent = n;
            ul.appendChild(li);
          }
          box.appendChild(ul);
          if (names.length > 8) {
            const more = document.createElement("p");
            more.textContent = `…and ${names.length - 8} more. See the list view.`;
            more.style.cssText = "margin:4px 0 0;font-size:0.85rem";
            box.appendChild(more);
          }
          new maplibregl.Popup({ offset: 14 }).setLngLat(coords).setDOMContent(box).addTo(m);
        });

        for (const layer of ["clusters", "points"]) {
          m.on("mouseenter", layer, () => (m.getCanvas().style.cursor = "pointer"));
          m.on("mouseleave", layer, () => (m.getCanvas().style.cursor = ""));
        }
        m.on("error", (ev) => {
          // A failed tile request should not hide the accessible list.
          if ((ev as { error?: { status?: number } }).error?.status === undefined) return;
        });
      } catch {
        if (!cancelled) setMapError(true);
      }
    })();

    return () => {
      cancelled = true;
      map?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view, mapStyleUrl]);

  // Push filtered data into the map.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !map.isStyleLoaded()) return;
    const src = map.getSource("alumni") as GeoJSONSource | undefined;
    if (!src) return;
    src.setData(toFeatures(groups) as unknown as GeoJSON.FeatureCollection);
    fit(map, groups, true);
  }, [groups]);

  const mapped = groups.reduce((n, g) => n + g.people.length, 0);

  return (
    <div>
      <form className="grid gap-4 border border-ivory-edge bg-ivory p-5 sm:grid-cols-2 lg:grid-cols-4" role="search" aria-label="Filter alumni" onSubmit={(e) => e.preventDefault()}>
        <div className="sm:col-span-2 lg:col-span-1">
          <label htmlFor="al-q" className="field-label">
            Search name, school or major
          </label>
          <input id="al-q" type="search" value={query} onChange={(e) => setQuery(e.target.value)} className="input" />
        </div>
        <div>
          <label htmlFor="al-year" className="field-label">
            Graduation year
          </label>
          <select id="al-year" value={year} onChange={(e) => setYear(e.target.value)} className="input">
            <option value="">Any year</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="al-field" className="field-label">
            Career field
          </label>
          <select id="al-field" value={field} onChange={(e) => setField(e.target.value)} className="input">
            <option value="">Any field</option>
            {fields.map((f) => (
              <option key={f} value={f}>
                {f}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="al-metro" className="field-label">
            Metropolitan area
          </label>
          <select id="al-metro" value={metro} onChange={(e) => setMetro(e.target.value)} className="input">
            <option value="">Anywhere</option>
            {metros.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-ink-soft" role="status" aria-live="polite">
          Showing {filtered.length} of {alumni.length} {alumni.length === 1 ? "alum" : "alumni"}
          {view === "map" && filtered.length > mapped ? ` (${mapped} on the map; the rest appear in the list)` : ""}.
          {filtersActive && (
            <>
              {" "}
              <button
                type="button"
                className="link"
                onClick={() => {
                  setQuery("");
                  setYear("");
                  setField("");
                  setMetro("");
                }}
              >
                Clear filters
              </button>
            </>
          )}
        </p>
        <div role="group" aria-label="Choose a view" className="inline-flex border border-navy">
          {(
            [
              ["map", "Map", "map"],
              ["list", "List", "list"],
            ] as const
          ).map(([key, label, icon]) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              onClick={() => setView(key)}
              className={cn("inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold", view === key ? "bg-navy text-white" : "bg-paper text-navy hover:bg-ivory")}
            >
              <Icon name={icon} size={16} /> {label}
            </button>
          ))}
        </div>
      </div>

      {view === "map" && (
        <div className="mt-4">
          {mapError ? (
            <p className="border border-dashed border-ivory-edge p-8 text-center text-ink-soft">The map could not be loaded. The list view has everything.</p>
          ) : (
            <>
              <div
                ref={containerRef}
                role="region"
                aria-label="Map of alumni university locations. The list view shows the same information."
                className="h-[28rem] w-full border border-ivory-edge bg-ivory-deep md:h-[34rem]"
              />
              <p className="mt-2 text-sm text-ink-soft">
                Each pin is a campus, never a home address. Pins close together group into larger circles; select one to zoom in.{" "}
                <button type="button" className="link" onClick={() => setView("list")}>
                  Prefer text? Switch to the list.
                </button>
              </p>
            </>
          )}
        </div>
      )}

      {view === "list" && (
        <div className="mt-4">
          {sorted.length === 0 ? (
            <p className="border border-dashed border-ivory-edge p-8 text-center text-ink-soft">No alumni match those filters.</p>
          ) : (
            <ul className="grid gap-5 md:grid-cols-2">
              {sorted.map((a) => (
                <li key={a.id} className="border-t-2 border-gold bg-paper p-6">
                  <h3 className="display display-sm text-navy">{a.display_name}</h3>
                  <p className="mt-1 font-semibold text-ink">{a.university}</p>
                  <p className="text-sm text-ink-soft">
                    {[a.graduation_year ? `Class of ${a.graduation_year}` : null, a.major, a.career_field, a.metro_area].filter(Boolean).join(" · ")}
                  </p>
                  {a.nwcc_participation && <p className="mt-3 text-sm text-ink-soft">With NWCC: {a.nwcc_participation}</p>}
                  {a.reflection && <p className="mt-3 border-l-2 border-gold pl-4 italic text-ink-soft">“{a.reflection}”</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
