#!/usr/bin/env python3
"""
Document Generator Module

Generates Markdown and optionally PDF documents from Safari tab data.
"""

import os
import logging
from pathlib import Path
from typing import List, Dict
from datetime import datetime

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class DocumentGenerator:
    """Generate Markdown and PDF documents from tab processing results."""

    def __init__(self, output_dir: str = "output"):
        """
        Initialize the document generator.

        Args:
            output_dir: Base directory for output files
        """
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)

    def _sanitize_anchor(self, text: str) -> str:
        """
        Create a URL-safe anchor from text.

        Args:
            text: The text to convert

        Returns:
            URL-safe anchor string
        """
        # Convert to lowercase and replace spaces with hyphens
        anchor = text.lower().replace(' ', '-')
        # Remove special characters
        anchor = ''.join(c for c in anchor if c.isalnum() or c == '-')
        return anchor

    def generate_markdown(
        self,
        results: List[Dict],
        timestamp: str,
        output_filename: str = "safari_tabs_preview.md",
        embed_images: bool = False
    ) -> str:
        """
        Generate a Markdown document from processing results.

        Args:
            results: List of tab processing results
            timestamp: Timestamp of when tabs were captured
            output_filename: Name of the output file
            embed_images: If True, embed images as base64; otherwise use file links

        Returns:
            Path to the generated Markdown file
        """
        logger.info(f"Generating Markdown document: {output_filename}")

        output_path = self.output_dir / output_filename

        # Group results by window
        windows = {}
        for result in results:
            window_num = result['window']
            if window_num not in windows:
                windows[window_num] = []
            windows[window_num].append(result)

        # Count statistics
        total_tabs = len(results)
        successful_archives = sum(1 for r in results if r['webarchive']['success'])
        successful_thumbnails = sum(1 for r in results if r['thumbnail']['success'])

        # Start building markdown
        md_lines = []

        # Header
        md_lines.append("# Safari Tab Previews")
        md_lines.append("")
        md_lines.append(f"**Generated:** {timestamp}")
        md_lines.append(f"**Total Tabs:** {total_tabs}")
        md_lines.append(f"**Successful Archives:** {successful_archives}/{total_tabs}")
        md_lines.append(f"**Successful Thumbnails:** {successful_thumbnails}/{total_tabs}")
        md_lines.append("")

        # Table of Contents
        md_lines.append("## Table of Contents")
        md_lines.append("")
        for window_num in sorted(windows.keys()):
            tab_count = len(windows[window_num])
            anchor = self._sanitize_anchor(f"window-{window_num}")
            md_lines.append(f"- [Window {window_num}](#{anchor}) ({tab_count} tabs)")
        md_lines.append("")
        md_lines.append("---")
        md_lines.append("")

        # Content for each window
        for window_num in sorted(windows.keys()):
            md_lines.append(f"## Window {window_num}")
            md_lines.append("")

            for result in windows[window_num]:
                tab_num = result['tab']
                title = result['title'] or "Untitled"
                url = result['url']

                # Section header
                md_lines.append(f"### Tab {tab_num}: {title}")
                md_lines.append("")

                # Metadata
                md_lines.append(f"**URL:** {url}")
                md_lines.append("")

                # Status indicators
                if result['webarchive']['success']:
                    webarchive_path = Path(result['webarchive']['path']).name
                    md_lines.append(f"✓ Web archive saved: `{webarchive_path}`")
                else:
                    error = result['webarchive']['error'] or 'Unknown error'
                    md_lines.append(f"✗ Web archive failed: {error}")

                md_lines.append("")

                # Thumbnail
                if result['thumbnail']['success']:
                    thumbnail_path = Path(result['thumbnail']['path'])

                    if embed_images:
                        # TODO: Implement base64 embedding
                        md_lines.append("*Base64 embedding not yet implemented*")
                    else:
                        # Use relative path
                        rel_path = os.path.relpath(thumbnail_path, self.output_dir)
                        md_lines.append(f"![Preview]({rel_path})")

                    md_lines.append("")

                    # Links
                    if result['webarchive']['success']:
                        webarchive_rel_path = os.path.relpath(
                            Path(result['webarchive']['path']),
                            self.output_dir
                        )
                        md_lines.append(f"📁 [Open Web Archive]({webarchive_rel_path}) | "
                                      f"🔗 [Visit Original URL]({url})")
                    else:
                        md_lines.append(f"🔗 [Visit Original URL]({url})")

                else:
                    error = result['thumbnail']['error'] or 'Unknown error'
                    md_lines.append(f"*Preview not available: {error}*")
                    md_lines.append("")
                    md_lines.append(f"🔗 [Visit Original URL]({url})")

                md_lines.append("")
                md_lines.append("---")
                md_lines.append("")

        # Write to file
        markdown_content = "\n".join(md_lines)

        with open(output_path, 'w', encoding='utf-8') as f:
            f.write(markdown_content)

        logger.info(f"✓ Markdown document created: {output_path}")

        return str(output_path)

    def generate_pdf(
        self,
        markdown_path: str,
        output_filename: str = "safari_tabs_preview.pdf"
    ) -> str:
        """
        Generate a PDF from a Markdown file using weasyprint.

        Args:
            markdown_path: Path to the Markdown file
            output_filename: Name of the output PDF file

        Returns:
            Path to the generated PDF file
        """
        try:
            import markdown
            from weasyprint import HTML, CSS

            logger.info(f"Generating PDF document: {output_filename}")

            output_path = self.output_dir / output_filename

            # Read markdown
            with open(markdown_path, 'r', encoding='utf-8') as f:
                md_content = f.read()

            # Convert to HTML
            html_content = markdown.markdown(
                md_content,
                extensions=['tables', 'fenced_code', 'toc']
            )

            # Add basic styling
            html_doc = f"""
            <!DOCTYPE html>
            <html>
            <head>
                <meta charset="UTF-8">
                <style>
                    body {{
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif;
                        line-height: 1.6;
                        max-width: 900px;
                        margin: 0 auto;
                        padding: 20px;
                    }}
                    h1 {{
                        color: #1d1d1f;
                        border-bottom: 3px solid #0071e3;
                        padding-bottom: 10px;
                    }}
                    h2 {{
                        color: #1d1d1f;
                        margin-top: 40px;
                        border-bottom: 2px solid #86868b;
                        padding-bottom: 5px;
                    }}
                    h3 {{
                        color: #424245;
                        margin-top: 30px;
                    }}
                    img {{
                        max-width: 100%;
                        height: auto;
                        border: 1px solid #d2d2d7;
                        border-radius: 8px;
                        margin: 10px 0;
                    }}
                    a {{
                        color: #0071e3;
                        text-decoration: none;
                    }}
                    a:hover {{
                        text-decoration: underline;
                    }}
                    hr {{
                        border: none;
                        border-top: 1px solid #d2d2d7;
                        margin: 20px 0;
                    }}
                    code {{
                        background-color: #f5f5f7;
                        padding: 2px 6px;
                        border-radius: 3px;
                        font-family: 'SF Mono', Monaco, monospace;
                        font-size: 0.9em;
                    }}
                </style>
            </head>
            <body>
                {html_content}
            </body>
            </html>
            """

            # Generate PDF
            HTML(string=html_doc, base_url=str(self.output_dir)).write_pdf(output_path)

            logger.info(f"✓ PDF document created: {output_path}")

            return str(output_path)

        except ImportError:
            error_msg = "weasyprint and markdown packages required for PDF generation. " \
                       "Install with: pip install weasyprint markdown"
            logger.error(error_msg)
            raise ImportError(error_msg)
        except Exception as e:
            logger.error(f"✗ Failed to generate PDF: {str(e)}")
            raise

    def generate_summary_json(
        self,
        results: List[Dict],
        timestamp: str,
        output_filename: str = "processing_summary.json"
    ) -> str:
        """
        Generate a JSON summary of the processing results.

        Args:
            results: List of tab processing results
            timestamp: Timestamp of when tabs were captured
            output_filename: Name of the output file

        Returns:
            Path to the generated JSON file
        """
        import json

        logger.info(f"Generating JSON summary: {output_filename}")

        output_path = self.output_dir / output_filename

        summary = {
            'timestamp': timestamp,
            'total_tabs': len(results),
            'successful_archives': sum(1 for r in results if r['webarchive']['success']),
            'successful_thumbnails': sum(1 for r in results if r['thumbnail']['success']),
            'failed_tabs': [
                {
                    'window': r['window'],
                    'tab': r['tab'],
                    'url': r['url'],
                    'title': r['title'],
                    'webarchive_error': r['webarchive']['error'],
                    'thumbnail_error': r['thumbnail']['error']
                }
                for r in results
                if not r['webarchive']['success'] or not r['thumbnail']['success']
            ],
            'results': results
        }

        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(summary, f, indent=2)

        logger.info(f"✓ JSON summary created: {output_path}")

        return str(output_path)


if __name__ == "__main__":
    # Test the generator
    generator = DocumentGenerator()

    test_results = [
        {
            'window': 1,
            'tab': 1,
            'url': 'https://example.com',
            'title': 'Example Domain',
            'webarchive': {'success': True, 'path': 'output/webarchives/w1_t1.webarchive'},
            'thumbnail': {'success': True, 'path': 'output/thumbnails/w1_t1.png'}
        }
    ]

    md_path = generator.generate_markdown(test_results, "2025-10-21 15:30:00")
    print(f"Generated: {md_path}")
