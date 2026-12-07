// Reference list used to pre-fill a campus location (rounded to ~1 km) for alumni profiles.
// Only campus-level coordinates — never a person's address. Administrators confirm or correct the location
// when approving each profile, and can enter any other institution manually.

export interface University {
  name: string;
  city: string;
  lat: number;
  lng: number;
}

export const UNIVERSITIES: University[] = [
  { name: "University of Washington (Seattle)", city: "Seattle, WA", lat: 47.66, lng: -122.31 },
  { name: "University of Washington Bothell", city: "Bothell, WA", lat: 47.76, lng: -122.19 },
  { name: "Washington State University", city: "Pullman, WA", lat: 46.73, lng: -117.15 },
  { name: "Western Washington University", city: "Bellingham, WA", lat: 48.73, lng: -122.49 },
  { name: "Seattle University", city: "Seattle, WA", lat: 47.61, lng: -122.32 },
  { name: "Seattle Pacific University", city: "Seattle, WA", lat: 47.65, lng: -122.36 },
  { name: "University of Puget Sound", city: "Tacoma, WA", lat: 47.26, lng: -122.48 },
  { name: "Gonzaga University", city: "Spokane, WA", lat: 47.67, lng: -117.4 },
  { name: "Bellevue College", city: "Bellevue, WA", lat: 47.58, lng: -122.15 },
  { name: "Stanford University", city: "Stanford, CA", lat: 37.43, lng: -122.17 },
  { name: "University of California, Berkeley", city: "Berkeley, CA", lat: 37.87, lng: -122.26 },
  { name: "University of California, Los Angeles", city: "Los Angeles, CA", lat: 34.07, lng: -118.45 },
  { name: "University of California, San Diego", city: "San Diego, CA", lat: 32.88, lng: -117.23 },
  { name: "University of California, Irvine", city: "Irvine, CA", lat: 33.64, lng: -117.84 },
  { name: "University of Southern California", city: "Los Angeles, CA", lat: 34.02, lng: -118.29 },
  { name: "California Institute of Technology", city: "Pasadena, CA", lat: 34.14, lng: -118.13 },
  { name: "University of Oregon", city: "Eugene, OR", lat: 44.04, lng: -123.07 },
  { name: "Oregon State University", city: "Corvallis, OR", lat: 44.56, lng: -123.28 },
  { name: "Harvard University", city: "Cambridge, MA", lat: 42.38, lng: -71.12 },
  { name: "Massachusetts Institute of Technology", city: "Cambridge, MA", lat: 42.36, lng: -71.09 },
  { name: "Boston University", city: "Boston, MA", lat: 42.35, lng: -71.11 },
  { name: "New England Conservatory", city: "Boston, MA", lat: 42.34, lng: -71.09 },
  { name: "Berklee College of Music", city: "Boston, MA", lat: 42.35, lng: -71.09 },
  { name: "Yale University", city: "New Haven, CT", lat: 41.31, lng: -72.92 },
  { name: "Brown University", city: "Providence, RI", lat: 41.83, lng: -71.4 },
  { name: "Dartmouth College", city: "Hanover, NH", lat: 43.7, lng: -72.29 },
  { name: "Princeton University", city: "Princeton, NJ", lat: 40.34, lng: -74.66 },
  { name: "Columbia University", city: "New York, NY", lat: 40.81, lng: -73.96 },
  { name: "New York University", city: "New York, NY", lat: 40.73, lng: -73.99 },
  { name: "The Juilliard School", city: "New York, NY", lat: 40.77, lng: -73.98 },
  { name: "Cornell University", city: "Ithaca, NY", lat: 42.45, lng: -76.48 },
  { name: "Eastman School of Music", city: "Rochester, NY", lat: 43.16, lng: -77.6 },
  { name: "University of Pennsylvania", city: "Philadelphia, PA", lat: 39.95, lng: -75.19 },
  { name: "Curtis Institute of Music", city: "Philadelphia, PA", lat: 39.95, lng: -75.17 },
  { name: "Carnegie Mellon University", city: "Pittsburgh, PA", lat: 40.44, lng: -79.94 },
  { name: "Johns Hopkins University", city: "Baltimore, MD", lat: 39.33, lng: -76.62 },
  { name: "Peabody Institute", city: "Baltimore, MD", lat: 39.3, lng: -76.62 },
  { name: "Duke University", city: "Durham, NC", lat: 36.0, lng: -78.94 },
  { name: "Georgia Institute of Technology", city: "Atlanta, GA", lat: 33.78, lng: -84.4 },
  { name: "University of Michigan", city: "Ann Arbor, MI", lat: 42.28, lng: -83.74 },
  { name: "Northwestern University", city: "Evanston, IL", lat: 42.06, lng: -87.68 },
  { name: "University of Chicago", city: "Chicago, IL", lat: 41.79, lng: -87.6 },
  { name: "University of Illinois Urbana-Champaign", city: "Urbana, IL", lat: 40.11, lng: -88.23 },
  { name: "University of Wisconsin–Madison", city: "Madison, WI", lat: 43.08, lng: -89.41 },
  { name: "University of Minnesota", city: "Minneapolis, MN", lat: 44.97, lng: -93.23 },
  { name: "University of Texas at Austin", city: "Austin, TX", lat: 30.28, lng: -97.73 },
  { name: "Rice University", city: "Houston, TX", lat: 29.72, lng: -95.4 },
  { name: "University of British Columbia", city: "Vancouver, BC", lat: 49.26, lng: -123.25 },
  { name: "Seoul National University", city: "Seoul, South Korea", lat: 37.46, lng: 126.95 },
  { name: "Yonsei University", city: "Seoul, South Korea", lat: 37.57, lng: 126.94 },
  { name: "KAIST", city: "Daejeon, South Korea", lat: 36.37, lng: 127.36 },
];

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

/** Exact (normalized) match against the reference list. */
export function lookupUniversity(name: string): University | null {
  const n = norm(name);
  if (!n) return null;
  return UNIVERSITIES.find((u) => norm(u.name) === n) ?? null;
}
