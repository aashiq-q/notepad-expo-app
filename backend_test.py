#!/usr/bin/env python3
"""
Comprehensive Backend API Tests for Notepad Application
Tests all CRUD operations, search functionality, and error handling
"""

import requests
import json
import time
from datetime import datetime
from typing import List, Dict, Any

# Backend URL from environment
BACKEND_URL = "https://quick-notes-29.preview.emergentagent.com/api"

class NotepadAPITester:
    def __init__(self):
        self.base_url = BACKEND_URL
        self.created_notes = []  # Track created notes for cleanup
        self.test_results = []
        
    def log_test(self, test_name: str, success: bool, message: str = "", response_data: Any = None):
        """Log test results"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status}: {test_name}")
        if message:
            print(f"   {message}")
        if not success and response_data:
            print(f"   Response: {response_data}")
        print()

    def test_root_endpoint(self):
        """Test GET /api/ - Root endpoint"""
        try:
            response = requests.get(f"{self.base_url}/")
            
            if response.status_code == 200:
                data = response.json()
                if data.get("message") == "Notepad API":
                    self.log_test("Root Endpoint", True, "API root endpoint working correctly")
                    return True
                else:
                    self.log_test("Root Endpoint", False, f"Unexpected response: {data}")
                    return False
            else:
                self.log_test("Root Endpoint", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Root Endpoint", False, f"Connection error: {str(e)}")
            return False

    def test_create_note(self, title: str, content: str, category: str = None, tags: List[str] = None, is_pinned: bool = False):
        """Test POST /api/notes - Create a new note"""
        note_data = {
            "title": title,
            "content": content,
            "isPinned": is_pinned
        }
        
        if category:
            note_data["category"] = category
        if tags:
            note_data["tags"] = tags
            
        try:
            response = requests.post(f"{self.base_url}/notes", json=note_data)
            
            if response.status_code == 200:
                note = response.json()
                # Verify required fields
                required_fields = ["id", "title", "content", "createdAt", "updatedAt", "isPinned"]
                missing_fields = [field for field in required_fields if field not in note]
                
                if missing_fields:
                    self.log_test("Create Note", False, f"Missing fields: {missing_fields}", note)
                    return None
                
                # Track created note for cleanup
                self.created_notes.append(note["id"])
                self.log_test("Create Note", True, f"Created note: {title}")
                return note
            else:
                self.log_test("Create Note", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Create Note", False, f"Error creating note: {str(e)}")
            return None

    def test_get_all_notes(self):
        """Test GET /api/notes - Get all notes"""
        try:
            response = requests.get(f"{self.base_url}/notes")
            
            if response.status_code == 200:
                notes = response.json()
                if isinstance(notes, list):
                    self.log_test("Get All Notes", True, f"Retrieved {len(notes)} notes")
                    return notes
                else:
                    self.log_test("Get All Notes", False, "Response is not a list", notes)
                    return None
            else:
                self.log_test("Get All Notes", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Get All Notes", False, f"Error getting notes: {str(e)}")
            return None

    def test_get_note_by_id(self, note_id: str):
        """Test GET /api/notes/{note_id} - Get specific note"""
        try:
            response = requests.get(f"{self.base_url}/notes/{note_id}")
            
            if response.status_code == 200:
                note = response.json()
                if note.get("id") == note_id:
                    self.log_test("Get Note by ID", True, f"Retrieved note: {note.get('title', 'Untitled')}")
                    return note
                else:
                    self.log_test("Get Note by ID", False, f"ID mismatch: expected {note_id}, got {note.get('id')}")
                    return None
            elif response.status_code == 404:
                self.log_test("Get Note by ID", True, "Correctly returned 404 for non-existent note")
                return None
            else:
                self.log_test("Get Note by ID", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Get Note by ID", False, f"Error getting note: {str(e)}")
            return None

    def test_update_note(self, note_id: str, updates: Dict[str, Any]):
        """Test PUT /api/notes/{note_id} - Update note"""
        try:
            response = requests.put(f"{self.base_url}/notes/{note_id}", json=updates)
            
            if response.status_code == 200:
                updated_note = response.json()
                
                # Verify updates were applied
                for key, value in updates.items():
                    if updated_note.get(key) != value:
                        self.log_test("Update Note", False, f"Update failed for {key}: expected {value}, got {updated_note.get(key)}")
                        return None
                
                self.log_test("Update Note", True, f"Successfully updated note: {updated_note.get('title', 'Untitled')}")
                return updated_note
            elif response.status_code == 404:
                self.log_test("Update Note", True, "Correctly returned 404 for non-existent note")
                return None
            else:
                self.log_test("Update Note", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Update Note", False, f"Error updating note: {str(e)}")
            return None

    def test_delete_note(self, note_id: str):
        """Test DELETE /api/notes/{note_id} - Delete note"""
        try:
            response = requests.delete(f"{self.base_url}/notes/{note_id}")
            
            if response.status_code == 200:
                result = response.json()
                if "deleted successfully" in result.get("message", "").lower():
                    self.log_test("Delete Note", True, "Note deleted successfully")
                    # Remove from tracking list
                    if note_id in self.created_notes:
                        self.created_notes.remove(note_id)
                    return True
                else:
                    self.log_test("Delete Note", False, f"Unexpected response: {result}")
                    return False
            elif response.status_code == 404:
                self.log_test("Delete Note", True, "Correctly returned 404 for non-existent note")
                return True
            else:
                self.log_test("Delete Note", False, f"HTTP {response.status_code}: {response.text}")
                return False
                
        except Exception as e:
            self.log_test("Delete Note", False, f"Error deleting note: {str(e)}")
            return False

    def test_search_notes(self, query: str, expected_count: int = None):
        """Test GET /api/notes/search/{query} - Search notes"""
        try:
            response = requests.get(f"{self.base_url}/notes/search/{query}")
            
            if response.status_code == 200:
                notes = response.json()
                if isinstance(notes, list):
                    message = f"Search for '{query}' returned {len(notes)} results"
                    if expected_count is not None:
                        if len(notes) == expected_count:
                            message += f" (expected {expected_count})"
                        else:
                            self.log_test("Search Notes", False, f"Expected {expected_count} results, got {len(notes)}")
                            return None
                    
                    self.log_test("Search Notes", True, message)
                    return notes
                else:
                    self.log_test("Search Notes", False, "Search response is not a list", notes)
                    return None
            else:
                self.log_test("Search Notes", False, f"HTTP {response.status_code}: {response.text}")
                return None
                
        except Exception as e:
            self.log_test("Search Notes", False, f"Error searching notes: {str(e)}")
            return None

    def test_error_handling(self):
        """Test error handling for non-existent resources"""
        print("Testing Error Handling...")
        
        # Test getting non-existent note
        fake_id = "non-existent-note-id"
        self.test_get_note_by_id(fake_id)
        
        # Test updating non-existent note
        self.test_update_note(fake_id, {"title": "Updated Title"})
        
        # Test deleting non-existent note
        self.test_delete_note(fake_id)

    def cleanup(self):
        """Clean up created notes"""
        print("Cleaning up created notes...")
        for note_id in self.created_notes.copy():
            try:
                requests.delete(f"{self.base_url}/notes/{note_id}")
                print(f"Cleaned up note: {note_id}")
            except:
                pass

    def run_comprehensive_tests(self):
        """Run all tests in sequence"""
        print("=" * 60)
        print("NOTEPAD API COMPREHENSIVE TESTING")
        print("=" * 60)
        print(f"Testing backend at: {self.base_url}")
        print()

        # Test 1: Root endpoint
        if not self.test_root_endpoint():
            print("❌ Root endpoint failed - stopping tests")
            return False

        # Test 2: Create multiple notes with different data
        print("Creating test notes...")
        
        # Note 1: Personal note with tags
        note1 = self.test_create_note(
            title="My Daily Journal",
            content="Today was a productive day. I learned about FastAPI and MongoDB integration. The weather was nice and I went for a walk in the park.",
            category="Personal",
            tags=["journal", "daily", "productivity"],
            is_pinned=True
        )
        
        # Note 2: Work note
        note2 = self.test_create_note(
            title="Project Meeting Notes",
            content="Discussed the new feature requirements with the team. Key points: 1) User authentication 2) Data persistence 3) Mobile responsiveness",
            category="Work",
            tags=["meeting", "project", "requirements"]
        )
        
        # Note 3: Recipe note
        note3 = self.test_create_note(
            title="Chocolate Chip Cookies Recipe",
            content="Ingredients: 2 cups flour, 1 cup butter, 1/2 cup sugar, chocolate chips. Bake at 350°F for 12 minutes.",
            category="Recipes",
            tags=["baking", "dessert", "cookies"]
        )
        
        # Note 4: Simple note without category/tags
        note4 = self.test_create_note(
            title="Quick Reminder",
            content="Don't forget to call mom tomorrow!"
        )

        if not all([note1, note2, note3, note4]):
            print("❌ Failed to create test notes - stopping tests")
            return False

        # Test 3: Get all notes
        all_notes = self.test_get_all_notes()
        if not all_notes:
            return False

        # Test 4: Get individual notes
        print("Testing individual note retrieval...")
        for note in [note1, note2, note3, note4]:
            if note:
                retrieved_note = self.test_get_note_by_id(note["id"])
                if not retrieved_note:
                    return False

        # Test 5: Update notes
        print("Testing note updates...")
        if note1:
            updated_note = self.test_update_note(note1["id"], {
                "title": "My Updated Daily Journal",
                "content": note1["content"] + "\n\nUpdate: Added more thoughts about the day.",
                "tags": ["journal", "daily", "productivity", "updated"]
            })
            if not updated_note:
                return False

        # Test 6: Search functionality
        print("Testing search functionality...")
        
        # Search by title
        search_results = self.test_search_notes("journal")
        if search_results is None:
            return False
            
        # Search by content
        search_results = self.test_search_notes("FastAPI")
        if search_results is None:
            return False
            
        # Search by category
        search_results = self.test_search_notes("Work")
        if search_results is None:
            return False
            
        # Search by tags
        search_results = self.test_search_notes("baking")
        if search_results is None:
            return False
            
        # Search with no results
        search_results = self.test_search_notes("nonexistentterm")
        if search_results is None:
            return False

        # Test 7: Error handling
        self.test_error_handling()

        # Test 8: Delete notes
        print("Testing note deletion...")
        if note4:  # Delete the simple reminder note
            if not self.test_delete_note(note4["id"]):
                return False
            
            # Verify it's actually deleted
            deleted_note = self.test_get_note_by_id(note4["id"])
            if deleted_note is not None:
                self.log_test("Verify Deletion", False, "Note still exists after deletion")
                return False

        # Final verification: Get all notes again
        final_notes = self.test_get_all_notes()
        if final_notes is None:
            return False

        print("=" * 60)
        print("TEST SUMMARY")
        print("=" * 60)
        
        passed = sum(1 for result in self.test_results if result["success"])
        total = len(self.test_results)
        
        print(f"Total Tests: {total}")
        print(f"Passed: {passed}")
        print(f"Failed: {total - passed}")
        print(f"Success Rate: {(passed/total)*100:.1f}%")
        
        if passed == total:
            print("\n🎉 ALL TESTS PASSED! The Notepad API is working correctly.")
            return True
        else:
            print(f"\n⚠️  {total - passed} tests failed. Check the details above.")
            return False

def main():
    """Main test execution"""
    tester = NotepadAPITester()
    
    try:
        success = tester.run_comprehensive_tests()
        return success
    except KeyboardInterrupt:
        print("\n\nTests interrupted by user")
        return False
    except Exception as e:
        print(f"\n\nUnexpected error during testing: {str(e)}")
        return False
    finally:
        # Always cleanup
        tester.cleanup()

if __name__ == "__main__":
    import sys
    success = main()
    sys.exit(0 if success else 1)