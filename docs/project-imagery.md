# Project imagery

Reviewed all 15 published `/projects/` pages on 2026-12-02, including the original local image files and desktop/mobile rendering.

## Rendering rules

- School marks use `object-fit: scale-down`. Photo selectors target direct photo children, so shared `cover` rules cannot crop a nested logo or enlarge its bitmap beyond its native size.
- Project hero images reserve their source aspect ratio through `imageAspectRatio` and use `contain`. Preserve whole group photographs, screenshots, illustrations and square artwork rather than forcing each into 4:3.
- Gallery photographs use `contain`. Supply `aspectRatio` for unusual source formats, such as a wide journal image. Figures align to the start of their grid cells so an image without a caption does not acquire an empty white caption area.
- Meaningful hero images have descriptions. Reuse an existing gallery description when the hero uses the same photograph; list thumbnails can remain decorative beside their text.
- Use an existing full source frame when available. The SUGAMING project now uses `gamejam-394.jpg` (1600×1067), rather than the pre-cropped journal cover (1200×630). Journal covers remain in their intended article and sharing contexts.

## Findings and disposition

| Record | Finding | Result |
| --- | --- | --- |
| Popov School | A 328×90 school wordmark was zoomed and cropped into a 4:3 photo frame. | Whole mark, native-size limit and descriptive alternative text. |
| TUES | The same photo selector overrode the logo's containment. | Whole mark without enlargement. |
| SPGE John Atanasoff | Raster school mark was oversized by the photo rule. | Whole mark, contained and limited to native size. |
| Telecommunications Schools | The square mark was cropped at its top and bottom. | Whole mark without cropping. |
| Atanasoff48 | The hero cropped the sides of the audience photograph and its embedded school watermark. | Original 1205:800 composition. |
| Sofia Game Jam | The hero cropped the sides of the team photograph. | Original 1600:1066 composition. |
| NASA Space Apps Sofia | The group photograph lost people at the sides. | Original 1600:1066 composition. |
| SUGAMING Game Jam | A wide, pre-cropped journal frame was cropped again, cutting off a host. | Existing full 1600×1067 frame; wide whiteboard gallery photograph keeps its format. |
| Venus Labyrinth | A square photograph of the physical control board was cropped into a landscape rectangle. | Whole square photograph. |
| InfoCareerCenter | The website screenshot lost its left and right edges. | Whole 2847:1524 screenshot. |
| SUGAMING ELEAGUE Spring 2027 | The first vector illustration did not show the name of the league. | English 16:9 banner from the league's brand kit, uncropped, with an explicit description. |
| Internship Programme 2026 | No verified photograph is attached to the record. | Text-led layout retained. |
| chillj jam | No event-specific photograph is attached to the planned record. | Text-led layout retained. |
| Open day at John Atanasoff | No event-specific photograph is attached to the planned record. | Text-led layout retained. |
| Telecommunications Hackathon | No event-specific photograph is attached; 320px testing also exposed overflowing facts and a long title. | Text-led layout, flexible fact columns and safe title wrapping. |

The inspected event photographs match their record descriptions and local event collections. This is a visual/content audit, not independent verification of the dates or identities in every photograph. Original school raster files retain their source quality; no AI enhancement or replacement brand artwork was created.

## Verification

The browser regression visits every project at 1440, 390 and 320 CSS pixels. It decodes all hero/gallery images, checks meaningful hero descriptions, native-ratio frames, uncropped logo/photo fit and page overflow. The desktop and 390px pages were also inspected through the shared browser preview; original-image contact sheets are in `outputs/project-imagery-20261202/`.

Design triad: ergonomics supported by viewport fit and alternative text; aesthetics supported by whole source compositions and proportionate marks; readability supported by intact wordmarks and screenshots. This does not claim complete accessibility compliance or usability testing.
