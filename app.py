#Stock Management System

from datetime import datetime

global stock_list
stock_list = {}

def stock_receipt():
    
    stock_id = input("Enter Stock ID: ").strip()
    if not stock_id:
        return
    elif not stock_id.isdigit():
        return
    stock_id = int(stock_id)
    
    
    stock_name = input("Enter Stock Name: ").strip()
    if not stock_name:
        return
    stock_name = stock_name.title()
    
    
    stock_quantity = str(input("Enter Stock Quantity: ")).strip()
    if not stock_quantity:
        return
    elif not stock_quantity.isdigit():
        return
    elif int(stock_quantity) <= 0:
        return
    stock_quantity = int(stock_quantity)
    
    
    stock_price = str(input("Enter Stock Price: ")).strip()
    if not stock_price:
        return
    elif not stock_price.replace('.','',1).isdigit():
        return
    elif float(stock_price) <= 0:
        return
    stock_price = float(stock_price)
    
    
    stock_date = str(input("Enter Stock Date (YYYY-MM-DD): ")).strip()
    try:
        stock_date = datetime.strptime(stock_date, "%Y-%m-%d").date()
    except ValueError:
        return
    if stock_date > datetime.now().date():
        return
    elif stock_date < datetime(2015, 1, 1).date():
        return
    stock_date = stock_date
    
    stock_list[stock_id] = {
        "name": stock_name,
        "quantity": stock_quantity,
        "price": stock_price,
        "date": stock_date
    }
    
  
def stock_update():
    
    update_stock_id = input("Enter Stock ID to update: ").strip()
    if not update_stock_id:
        return
    elif not update_stock_id.isdigit():
        return
    update_stock_id = int(update_stock_id)
    if update_stock_id not in stock_list:
        return
    
    
    update_stock_name = input("Enter new Stock Name: ").strip()
    if not update_stock_name:
        return
    elif not update_stock_name.isalpha():
        return
    update_stock_name = update_stock_name.title()   
    
    
    update_stock_quantity = input("Enter new Stock Quantity: ").strip()   
    if not update_stock_quantity:
        return
    elif not update_stock_quantity.isdigit():
        return
    elif int(update_stock_quantity) <= 0:
        return
    update_stock_quantity = int(update_stock_quantity)
    
    
    update_stock_price = input("Enter new Stock Price: ").strip()
    if not update_stock_price:
        return
    elif not update_stock_price.replace('.','',1).isdigit():
        return
    elif float(update_stock_price) <= 0:
        return
    update_stock_price = float(update_stock_price)
    
    
    update_stock_date = input("Enter new Stock Date (YYYY-MM-DD): ").strip()
    try:
        update_stock_date = datetime.strptime(update_stock_date, "%Y-%m-%d").date()
    except ValueError:
        return
    if update_stock_date > datetime.now().date():
        return
    elif update_stock_date < datetime(2015, 1, 1).date():
        return
    update_stock_date = update_stock_date
    
    
    if update_stock_id in stock_list:
        stock_list[update_stock_id] = {
            "name": update_stock_name,
            "quantity": update_stock_quantity,
            "price": update_stock_price,
            "date": update_stock_date
        }
    else:
        return
             
    
def stock_delete():
    
    delete_stock_id = input("Enter Stock ID to delete: ").strip()
    if not delete_stock_id:
        return
    elif not delete_stock_id.isdigit():
        return
    delete_stock_id = int(delete_stock_id)

    if delete_stock_id in stock_list:
        ask = input("Are you sure you want to delete this stock? (yes/no): ").strip().lower()
        if ask == "no":
            return
        elif ask == "yes":
            del stock_list[delete_stock_id]
        else:
            return
    else:
        return

while True:
    print("\n-----------------------------")
    print("Stock Management System")
    print("1. Stock Receipt")
    print("2. Stock Update")
    print("3. Stock Delete")
    print("4. Exit")
    print("-------------------------------")
    
    choice = input("Enter your choice: ")
    
    if choice == '1':
        try:
            stock_receipt()
        except ValueError as e:
            print(f"Error: {e}")
        
    elif choice == '2':
        try:
            stock_update()
        except ValueError as e:
            print(f"Error: {e}")
    elif choice == '3':
        try:
            stock_delete()
        except ValueError as e:
            print(f"Error: {e}")
    elif choice == '4':
        print("Exiting the system.")
        break
    else:
        print("Invalid choice. Please try again.")
