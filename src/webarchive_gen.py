#!/usr/bin/env python3
"""
Webarchive Generator Module

Creates web archives from URLs and generates thumbnails using macOS native tools.
"""

import subprocess
import os
import logging
from pathlib import Path
from typing import Dict, Optional
from concurrent.futures import ThreadPoolExecutor, as_completed

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class WebarchiveGenerator:
    """Generate web archives and thumbnails using macOS native tools."""

    def __init__(self, output_dir: str = "output", timeout: int = 30):
        """
        Initialize the generator.

        Args:
            output_dir: Base directory for output files
            timeout: Timeout in seconds for webarchiver
        """
        self.output_dir = Path(output_dir)
        self.webarchive_dir = self.output_dir / "webarchives"
        self.thumbnail_dir = self.output_dir / "thumbnails"
        self.timeout = timeout

        # Create directories
        self.webarchive_dir.mkdir(parents=True, exist_ok=True)
        self.thumbnail_dir.mkdir(parents=True, exist_ok=True)

    def create_webarchive(self, url: str, output_name: str) -> Dict[str, any]:
        """
        Create a web archive from a URL.

        Args:
            url: The URL to archive
            output_name: Base name for the output file (without extension)

        Returns:
            Dict with success status, path, and error message if any
        """
        output_path = self.webarchive_dir / f"{output_name}.webarchive"

        try:
            logger.info(f"Creating webarchive for: {url}")
            cmd = ['webarchiver', '-url', url, '-output', str(output_path)]

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=self.timeout
            )

            if result.returncode == 0 and output_path.exists():
                logger.info(f"✓ Webarchive created: {output_path.name}")
                return {
                    'success': True,
                    'path': str(output_path),
                    'error': None
                }
            else:
                error_msg = result.stderr or "Webarchive creation failed"
                logger.error(f"✗ Failed to create webarchive: {error_msg}")
                return {
                    'success': False,
                    'path': None,
                    'error': error_msg
                }

        except subprocess.TimeoutExpired:
            error_msg = f"Timeout after {self.timeout}s"
            logger.error(f"✗ Webarchive creation timed out for {url}")
            return {
                'success': False,
                'path': None,
                'error': error_msg
            }
        except Exception as e:
            logger.error(f"✗ Exception creating webarchive: {str(e)}")
            return {
                'success': False,
                'path': None,
                'error': str(e)
            }

    def generate_thumbnail(
        self,
        webarchive_path: str,
        output_name: str,
        size: int = 1920
    ) -> Dict[str, any]:
        """
        Generate a thumbnail from a webarchive using qlmanage.

        Args:
            webarchive_path: Path to the webarchive file
            output_name: Base name for the thumbnail (without extension)
            size: Thumbnail size (width)

        Returns:
            Dict with success status, path, and error message if any
        """
        try:
            logger.info(f"Generating thumbnail for: {Path(webarchive_path).name}")

            # qlmanage creates files with .png extension automatically
            cmd = [
                'qlmanage',
                '-t',
                '-s', str(size),
                '-o', str(self.thumbnail_dir),
                webarchive_path
            ]

            result = subprocess.run(
                cmd,
                capture_output=True,
                text=True,
                timeout=10
            )

            # qlmanage appends .png to the original filename
            expected_thumbnail = self.thumbnail_dir / f"{Path(webarchive_path).name}.png"

            # Rename to our desired name
            final_thumbnail = self.thumbnail_dir / f"{output_name}.png"

            if expected_thumbnail.exists():
                expected_thumbnail.rename(final_thumbnail)
                logger.info(f"✓ Thumbnail created: {final_thumbnail.name}")
                return {
                    'success': True,
                    'path': str(final_thumbnail),
                    'error': None
                }
            else:
                error_msg = "Thumbnail file not created"
                logger.error(f"✗ {error_msg}")
                return {
                    'success': False,
                    'path': None,
                    'error': error_msg
                }

        except Exception as e:
            logger.error(f"✗ Exception generating thumbnail: {str(e)}")
            return {
                'success': False,
                'path': None,
                'error': str(e)
            }

    def process_tab(
        self,
        url: str,
        title: str,
        window_num: int,
        tab_num: int
    ) -> Dict[str, any]:
        """
        Process a single tab: create webarchive and thumbnail.

        Args:
            url: Tab URL
            title: Tab title
            window_num: Window number
            tab_num: Tab number

        Returns:
            Dict with processing results and metadata
        """
        # Create safe filename
        output_name = f"w{window_num}_t{tab_num}"

        # Create webarchive
        webarchive_result = self.create_webarchive(url, output_name)

        # Generate thumbnail if webarchive was successful
        thumbnail_result = {'success': False, 'path': None, 'error': 'Webarchive creation failed'}

        if webarchive_result['success']:
            thumbnail_result = self.generate_thumbnail(
                webarchive_result['path'],
                output_name
            )

        return {
            'window': window_num,
            'tab': tab_num,
            'url': url,
            'title': title,
            'webarchive': webarchive_result,
            'thumbnail': thumbnail_result
        }

    def process_tabs_parallel(
        self,
        tabs: list,
        max_workers: int = 5
    ) -> list:
        """
        Process multiple tabs in parallel.

        Args:
            tabs: List of tab dicts with url, title, windowNum, tabNum
            max_workers: Maximum number of parallel workers

        Returns:
            List of processing results
        """
        results = []

        logger.info(f"Processing {len(tabs)} tabs with {max_workers} workers")

        with ThreadPoolExecutor(max_workers=max_workers) as executor:
            # Submit all tasks
            future_to_tab = {
                executor.submit(
                    self.process_tab,
                    tab['url'],
                    tab['title'],
                    tab['windowNum'],
                    tab['tabNum']
                ): tab
                for tab in tabs
            }

            # Collect results as they complete
            for future in as_completed(future_to_tab):
                tab = future_to_tab[future]
                try:
                    result = future.result()
                    results.append(result)
                except Exception as e:
                    logger.error(f"Exception processing tab {tab['url']}: {str(e)}")
                    results.append({
                        'window': tab['windowNum'],
                        'tab': tab['tabNum'],
                        'url': tab['url'],
                        'title': tab['title'],
                        'webarchive': {'success': False, 'path': None, 'error': str(e)},
                        'thumbnail': {'success': False, 'path': None, 'error': 'Not attempted'}
                    })

        # Sort results by window and tab number
        results.sort(key=lambda x: (x['window'], x['tab']))

        return results


if __name__ == "__main__":
    # Test the generator
    generator = WebarchiveGenerator()

    test_tabs = [
        {
            'url': 'https://example.com',
            'title': 'Example Domain',
            'windowNum': 1,
            'tabNum': 1
        }
    ]

    results = generator.process_tabs_parallel(test_tabs)

    print("\nResults:")
    for result in results:
        print(f"  {result['title']}: Webarchive={result['webarchive']['success']}, "
              f"Thumbnail={result['thumbnail']['success']}")
