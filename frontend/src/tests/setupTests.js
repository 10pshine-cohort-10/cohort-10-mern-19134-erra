import "@testing-library/jest-dom";
import { TextEncoder, TextDecoder } from "util";

// React Router needs these, but the test browser does not have them
global.TextEncoder = TextEncoder;
global.TextDecoder = TextDecoder;
