import MixinStorage "blob-storage/Mixin";
import Storage "blob-storage/Storage";
import Array "mo:core/Array";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Text "mo:core/Text";
import Iter "mo:core/Iter";

actor {
  // Entry type representing a text entry with an optional photo
  type Entry = {
    id : Text;
    content : Text;
    photo : ?Storage.ExternalBlob;
  };

  module Entry {
    public func compare(a : Entry, b : Entry) : Order.Order {
      Text.compare(a.id, b.id);
    };
  };

  // Store entries using persistent Map
  let entries = Map.empty<Text, Entry>();

  // Include storage capabilities for photo handling
  include MixinStorage();

  // Create a new entry
  public shared ({ caller }) func addEntry(id : Text, content : Text) : async () {
    if (entries.containsKey(id)) {
      Runtime.trap("Entry with this ID already exists");
    };
    let entry : Entry = {
      id;
      content;
      photo = null;
    };
    entries.add(id, entry);
  };

  // Edit an existing entry
  public shared ({ caller }) func editEntry(id : Text, newContent : Text) : async () {
    switch (entries.get(id)) {
      case (null) { Runtime.trap("Entry not found") };
      case (?entry) {
        let updatedEntry : Entry = {
          id;
          content = newContent;
          photo = entry.photo;
        };
        entries.add(id, updatedEntry);
      };
    };
  };

  // Add a photo to an entry
  public shared ({ caller }) func addPhotoToEntry(id : Text, photo : Storage.ExternalBlob) : async () {
    switch (entries.get(id)) {
      case (null) { Runtime.trap("Entry not found") };
      case (?entry) {
        let updatedEntry : Entry = {
          id;
          content = entry.content;
          photo = ?photo;
        };
        entries.add(id, updatedEntry);
      };
    };
  };

  // Get an entry by ID
  public query ({ caller }) func getEntry(id : Text) : async Entry {
    switch (entries.get(id)) {
      case (null) { Runtime.trap("Entry not found") };
      case (?entry) { entry };
    };
  };

  // Get all entries
  public query ({ caller }) func getAllEntries() : async [Entry] {
    entries.values().toArray().sort();
  };

  // Delete an entry
  public shared ({ caller }) func deleteEntry(id : Text) : async () {
    if (not entries.containsKey(id)) {
      Runtime.trap("Entry not found");
    };
    entries.remove(id);
  };
};

