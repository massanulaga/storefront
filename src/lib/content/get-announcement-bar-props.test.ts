import { describe, expect, it } from "vitest";
import { toAnnouncementBar } from "@/lib/content/get-announcement-bar-props";

describe("toAnnouncementBar", () => {
	it("returns null when the switch is off", () => {
		expect(
			toAnnouncementBar({ announcementBarEnabled: false, announcementBarMessage: "Summer sale" }),
		).toBeNull();
	});

	it("returns null when the message is empty or whitespace", () => {
		expect(toAnnouncementBar({ announcementBarEnabled: true, announcementBarMessage: "" })).toBeNull();
		expect(toAnnouncementBar({ announcementBarEnabled: true, announcementBarMessage: "   " })).toBeNull();
	});

	it("returns a dismissible bar keyed on the message text when on", () => {
		expect(
			toAnnouncementBar({
				announcementBarEnabled: true,
				announcementBarMessage: "  Shipping delayed until Tuesday  ",
			}),
		).toEqual({
			id: "",
			message: "Shipping delayed until Tuesday",
			href: null,
			linkLabel: null,
			dismissible: true,
		});
	});
});
