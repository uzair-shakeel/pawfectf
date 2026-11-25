import * as local from "./api";
import * as pawfect from "./pawfect";

const useLocal = process.env.PAWFECT_BACKEND === "0";
const source = useLocal ? local : pawfect;

export const api = source.api;
export const getUser = source.getUser;
export const getListing = source.getListing;
export const publicListings = source.publicListings;
